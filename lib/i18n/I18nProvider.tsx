import { resolveTemplate, translator, type Translator } from '@solid-primitives/i18n';
import type { JSX } from '@solidjs/web';
import { createContext, createEffect, createMemo, useContext, type Accessor } from 'solid-js';

import { useSettings } from '@/lib/SettingsProvider';
import type { LanguagePreference, Locale } from '@/types/i18n';

import { resolveLocale } from './locale';
import { dictionaries, type MessagesFlat } from './messages';

interface I18n {
    locale: Accessor<Locale>;
    t: Translator<MessagesFlat>;
    setLanguage: (language: LanguagePreference) => void;
}

const I18nContext = createContext<I18n>();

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
