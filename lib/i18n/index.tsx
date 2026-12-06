import {
    flatten,
    resolveTemplate,
    translator,
    type Flatten,
    type Translator,
} from '@solid-primitives/i18n';
import type { JSX } from '@solidjs/web';
import { createContext, createEffect, createMemo, useContext, type Accessor } from 'solid-js';
import { browser } from 'wxt/browser';

import { useSettings } from '@/lib/use-settings';
import type { LanguagePreference, Locale } from '@/types/i18n';

import { en } from './dictionaries/en';
import { zhCN, type Messages } from './dictionaries/zh-CN';

/** 扁平后的字符串文案 key，用于静态模型（菜单、页签等）引用翻译。 */
export type MessageKey = {
    [K in keyof Flatten<Messages>]: Flatten<Messages>[K] extends string ? K : never;
}[keyof Flatten<Messages>];

const dictionaries: Record<Locale, Flatten<Messages>> = {
    'zh-CN': flatten(zhCN),
    en: flatten(en),
};

interface I18n {
    locale: Accessor<Locale>;
    t: Translator<Flatten<Messages>>;
    setLanguage: (language: LanguagePreference) => void;
}

const I18nContext = createContext<I18n>();

function matchSupportedLocale(tag: string): Locale | undefined {
    const value = tag.toLowerCase();
    if (value.startsWith('zh')) return 'zh-CN';
    if (value.startsWith('en')) return 'en';
    return undefined;
}

/** 把设置里的偏好解析成实际语言；不支持的系统语言回退到英文。 */
export function resolveLocale(preference: LanguagePreference): Locale {
    if (preference !== 'system') return preference;

    const tag = browser.i18n?.getUILanguage?.() ?? navigator.language;
    return matchSupportedLocale(tag) ?? 'en';
}

export function I18nProvider(props: { children: JSX.Element }) {
    const { settings, update } = useSettings();

    const locale = createMemo<Locale>(() => resolveLocale(settings().language));
    const t = translator(
        () => dictionaries[locale()],
        resolveTemplate,
        (path) => {
            if (import.meta.env.DEV) {
                console.warn(`[i18n] missing key: ${path} (${locale()})`);
            }
            return path;
        },
    );

    // 让屏幕阅读器和 :lang() 跟着当前界面语言走。
    createEffect(
        () => locale(),
        (current) => {
            document.documentElement.lang = current;
        },
    );

    return (
        <I18nContext
            value={{
                locale,
                t,
                setLanguage: (language) => update({ language }),
            }}
        >
            {props.children}
        </I18nContext>
    );
}

export function useI18n() {
    return useContext(I18nContext);
}
