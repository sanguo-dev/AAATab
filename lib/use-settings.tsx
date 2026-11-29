import type { JSX } from '@solidjs/web';
import { createContext, createSignal, onSettled, useContext } from 'solid-js';

import type { LayoutSettings, Settings } from '@/types/settings';

import { DEFAULT_SETTINGS, normalizeLayout, settingsItem } from './settings';

interface SettingsStore {
    settings: () => Settings;
    update: (patch: Partial<Settings>) => void;
    /**
     * 只改 layout 的某几项。
     *
     * 合并的是 store 里最新的值，而不是 `settings()` 的快照：连续改多项时
     * （比如一次输入事件里同时写两个字段），后一次不会把前一次覆盖掉。
     */
    updateLayout: (patch: Partial<LayoutSettings>) => void;
}

const SettingsContext = createContext<SettingsStore>();

export function SettingsProvider(props: { children: JSX.Element }) {
    let current: Settings = { ...DEFAULT_SETTINGS };
    const [settings, setSettings] = createSignal<Settings>(current);

    const apply = (value: Partial<Settings> | null | undefined) => {
        const next: Settings = {
            ...DEFAULT_SETTINGS,
            ...(value ?? {}),
            // 老版本的 settings 没有 layout，存储也可能被手改：读进来先修一遍。
            layout: normalizeLayout(value?.layout),
        };

        // 自己的写入也会从 storage 回显一次。内容没变就别换新对象：
        // 每个新对象都会让订阅 settings 的组件重跑一遍。
        if (JSON.stringify(next) === JSON.stringify(current)) return;

        current = next;
        setSettings(current);
    };

    const update = (patch: Partial<Settings>) => {
        current = { ...current, ...patch };
        setSettings(current);
        void settingsItem.setValue(current);
    };

    const updateLayout = (patch: Partial<LayoutSettings>) => {
        update({ layout: { ...current.layout, ...patch } });
    };

    onSettled(() => {
        let active = true;
        let receivedUpdate = false;

        const unwatch = settingsItem.watch((value) => {
            receivedUpdate = true;
            apply(value);
        });
        void settingsItem.getValue().then((value) => {
            // A storage change that arrived while loading is newer than this read.
            if (active && !receivedUpdate) apply(value);
        });

        return () => {
            active = false;
            unwatch();
        };
    });

    return <SettingsContext value={{ settings, update, updateLayout }}>{props.children}</SettingsContext>;
}

export function useSettings() {
    return useContext(SettingsContext);
}
