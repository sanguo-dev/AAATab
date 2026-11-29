/** 页面空白处右键（全局菜单）的命令。 */
export type GlobalMenuCommand =
    | 'add-icon'
    | 'add-widget'
    | 'random-wallpaper'
    | 'download-wallpaper'
    | 'edit-home'
    | 'zen-mode'
    | 'search-icon';

/** cell 右键菜单能发出的命令；具体做什么由页面层决定。 */
export type CellMenuCommand = 'open-current' | 'open-new' | 'edit-icon' | 'delete';
