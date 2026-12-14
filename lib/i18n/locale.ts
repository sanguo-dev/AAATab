import { browser } from 'wxt/browser';

import type { LanguagePreference, Locale } from '@/types/i18n';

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
