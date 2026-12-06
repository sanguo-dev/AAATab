import type { MessageKey } from '@/lib/i18n';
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
