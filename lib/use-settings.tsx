import type { JSX } from '@solidjs/web';
import { createContext, createSignal, onSettled, useContext } from 'solid-js';

import type { Settings } from '@/types/settings';

import { DEFAULT_SETTINGS, settingsItem } from './settings';

interface SettingsStore {
    settings: () => Settings;
    update: (patch: Partial<Settings>) => void;
}

const SettingsContext = createContext<SettingsStore>();

export function SettingsProvider(props: { children: JSX.Element }) {
    let current: Settings = { ...DEFAULT_SETTINGS };
    const [settings, setSettings] = createSignal<Settings>(current);

    const apply = (value: Partial<Settings> | null | undefined) => {
        const next: Settings = { ...DEFAULT_SETTINGS, ...(value ?? {}) };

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

    return <SettingsContext value={{ settings, update }}>{props.children}</SettingsContext>;
}

export function useSettings() {
    return useContext(SettingsContext);
}
