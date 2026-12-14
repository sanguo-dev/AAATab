import {
    Atom,
    Bookmark,
    CodeXml,
    Globe,
    House,
    Network,
    Sparkles,
    type LucideIcon,
} from '@lucide/solid';

import type { MessageKey } from '@/lib/i18n/messages';
import type { GlobalMenuCommand } from '@/types/menu';

interface GlobalMenuEntry {
    command: GlobalMenuCommand;
    labelKey: MessageKey;
    /** 还没实现的功能：先占位，菜单里灰掉。 */
    pending?: boolean;
}

/**
 * 全局右键菜单模型。加一项只改这里 + `App.tsx` 的 `runCommand`。
 * `pending` 的项只占位，不可点。
 */
export const GLOBAL_MENU: GlobalMenuEntry[] = [
    { command: 'add-icon', labelKey: 'newtab.menu.addIcon' },
    { command: 'add-widget', labelKey: 'newtab.menu.addWidget', pending: true },
    { command: 'random-wallpaper', labelKey: 'newtab.menu.randomWallpaper', pending: true },
    { command: 'download-wallpaper', labelKey: 'newtab.menu.downloadWallpaper', pending: true },
    { command: 'edit-home', labelKey: 'newtab.menu.editHome' },
    { command: 'zen-mode', labelKey: 'newtab.menu.zenMode' },
    { command: 'search-icon', labelKey: 'newtab.menu.searchIcon', pending: true },
];

export interface PageIconOption {
    /** 存进 dashboard 的图标 id；界面里靠它找回 lucide 组件。 */
    glyph: string;
    /** 图标对应的标题；选中图标时会一并填进标题输入框。 */
    titleKey: MessageKey;
    icon: LucideIcon;
}

/**
 * 新建主页时可选的图标。加一项只改这里和词典；
 * 页面里只存 `glyph`，以后换图标组件不影响已有数据。
 */
export const PAGE_ICON_OPTIONS: PageIconOption[] = [
    { glyph: 'house', titleKey: 'newtab.pageIcons.home', icon: House },
    { glyph: 'globe', titleKey: 'newtab.pageIcons.sites', icon: Globe },
    { glyph: 'sparkles', titleKey: 'newtab.pageIcons.aiOffice', icon: Sparkles },
    { glyph: 'atom', titleKey: 'newtab.pageIcons.aiTools', icon: Atom },
    { glyph: 'network', titleKey: 'newtab.pageIcons.network', icon: Network },
    { glyph: 'code', titleKey: 'newtab.pageIcons.dev', icon: CodeXml },
    { glyph: 'bookmark', titleKey: 'newtab.pageIcons.bookmarks', icon: Bookmark },
];

/** id → 图标项；页面里存的 glyph 认不出来时按没有图标处理。 */
export const PAGE_ICON_BY_GLYPH = new Map(
    PAGE_ICON_OPTIONS.map((option) => [option.glyph, option]),
);
