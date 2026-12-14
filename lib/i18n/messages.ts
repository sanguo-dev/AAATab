import { flatten, type Flatten } from '@solid-primitives/i18n';

import type { Locale } from '@/types/i18n';

import { en } from './dictionaries/en';
import { zhCN, type Messages } from './dictionaries/zh-CN';

/** 扁平后的字符串文案 key，用于静态模型（菜单、页签等）引用翻译。 */
export type MessageKey = {
    [K in keyof Flatten<Messages>]: Flatten<Messages>[K] extends string ? K : never;
}[keyof Flatten<Messages>];

export type MessagesFlat = Flatten<Messages>;

/** 各语言的扁平词典；`Locale` 与类型里的语言集合对应。 */
export const dictionaries: Record<Locale, MessagesFlat> = {
    'zh-CN': flatten(zhCN),
    en: flatten(en),
};
