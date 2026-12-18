import type { Messages } from './zh-CN';

const count = (value: number, one: string, many: string) =>
    `${value} ${value === 1 ? one : many}`;

/** 英文文案；结构由中文词典的 `Messages` 强制对齐。 */
export const en: Messages = {
    common: {
        cancel: 'Cancel',
        confirm: 'Confirm',
        close: 'Close',
        apply: 'Apply',
        back: 'Back',
        done: 'Done',
        reset: 'Reset',
        delete: 'Delete',
        settings: 'Settings',
        friend: 'friend',
        unnamed: 'Untitled',
    },

    newtab: {
        title: 'New Tab',
        search: 'Search',
        home: 'Home',
        settingsTitle: 'Settings',
        openSettingsAria: 'Open settings',

        rail: {
            ariaLabel: 'Page rail',
            add: 'Add page',
            pageName: (number: number) => `Page ${number}`,
            addTitle: 'Add page',
            addHint: 'Type a title, or pick an icon; picking one also sets the title to its name.',
            titleLabel: 'Title',
            titlePlaceholder: 'Page title',
            iconLabel: 'Icon',
            create: 'Add',
        },

        pageIcons: {
            home: 'Home',
            sites: 'Sites',
            aiOffice: 'AI work',
            aiTools: 'AI tools',
            network: 'Network',
            dev: 'Dev',
            bookmarks: 'Bookmarks',
        },

        menu: {
            addIcon: 'Add icon',
            addWidget: 'Add widget',
            randomWallpaper: 'Random wallpaper',
            downloadWallpaper: 'Download wallpaper',
            editHome: 'Edit home',
            zenMode: 'Zen mode',
            searchIcon: 'Search icons',
        },

        cell: {
            openCurrent: 'Open in this tab',
            openNew: 'Open in new tab',
            editIcon: 'Edit icon',
            delete: 'Delete',
            deleteAria: 'Delete cell',
            missing: 'This cell no longer exists.',
            unsupportedWidget: 'Unsupported widget',
        },

        drawer: {
            addTitle: 'Add icon',
            editTitle: 'Edit icon',
            missingCell: 'This cell no longer exists.',
        },

        add: {
            custom: 'Custom',
            addWidget: 'Add widget',
            addWidgetPending: 'Add widget (coming soon)',
            searchIcons: 'Search icons',
            searchIconsAria: 'Search icons',
            noIcons: 'No matching icons',
            all: 'All',
            favorites: 'Favorites',
            openInNewTab: (url: string) => `Open ${url} in a new tab`,
        },

        custom: {
            addTitle: 'Add custom icon',
            back: 'Back',
            done: 'Done',
            url: 'Link address',
            name: 'Name',
            namePlaceholder: 'Name',
            onlineTab: 'Online icons',
            solidTab: 'Solid color',
            uploadTab: 'Local upload',
            loading: 'Looking for icons…',
            noIconsWithUrl: "No icons found; the address's icon will be resolved after saving.",
            noIconsNoUrl: 'Enter an address to find icons automatically.',
            hint: "Click an icon to crop and use it. If you don't pick one, the icon is resolved from the address after saving.",
            cropAria: (url: string) => `Crop icon ${url}`,
            color: 'Color',
            colorAria: (color: string) => `Color ${color}`,
            iconText: 'Icon text',
            iconTextPlaceholder: 'e.g. G',
            iconTextAria: 'Icon text',
            preview: 'Preview',
            uploadUnsupported: "Local upload isn't supported yet.",
        },

        crop: {
            title: 'Crop icon',
            description:
                'Drag the corners to resize the crop area, drag inside to move it, and confirm to apply it to this icon.',
            rotate: 'Rotate',
            reset: 'Reset',
            zoomOut: 'Zoom out',
            zoomIn: 'Zoom in',
            confirm: 'Confirm',
        },

        zen: {
            ariaLabel: 'Zen mode',
            greetings: {
                lateNight: "It's late",
                morning: 'Good morning',
                forenoon: 'Good morning',
                noon: 'Good afternoon',
                afternoon: 'Good afternoon',
                evening: 'Good evening',
            },
            greetingLine: (greeting: string, name: string) => `${greeting}, ${name}`,
            exitHint: 'Press Esc to exit Zen mode',
        },
    },

    options: {
        title: 'AAATab Settings',

        tabs: {
            general: 'General',
            background: 'Background',
            layout: 'Layout',
            zen: 'Zen mode',
            language: 'Language',
            data: 'Data',
        },

        shell: {
            closeMenu: 'Close menu',
            openMenu: 'Open menu',
            navAria: 'Settings navigation',
            settings: 'Settings',
            subtitle: 'Customize your new tab page. Changes are saved automatically.',
        },

        general: {
            cardTitle: 'Greeting',
            nameLabel: 'Your name',
            namePlaceholder: 'friend',
            nameHint: 'When empty, the new tab page and Zen mode call you "friend".',
            iconCardTitle: 'Settings icon',
            cornerTopLeft: 'Top left',
            cornerTopRight: 'Top right',
            cornerBottomLeft: 'Bottom left',
            cornerBottomRight: 'Bottom right',
            iconHint:
                'The settings icon sits in one corner of the home page, bottom left by default; it stays translucent and becomes clear on hover.',
        },

        language: {
            cardTitle: 'Interface language',
            system: 'Follow system',
            native: {
                zhCN: '简体中文',
                en: 'English',
            },
            hint: 'Applies to the new tab page, settings, and popup. "Follow system" uses your browser language and falls back to English.',
        },

        background: {
            cardTitle: 'New tab background',
            optionsCardTitle: 'Settings page background',
            tabs: {
                default: 'Default',
                solid: 'Solid',
                bing: 'Bing',
                url: 'URL',
                upload: 'Upload',
            },
            defaultHint: 'Keep the built-in dark gradient background; nothing is overlaid.',
            solidAria: (color: string) => `Background color ${color}`,
            solidHint: 'The selected color fills the entire page; content sits on top.',
            bingLoading: "Fetching today's Bing wallpaper…",
            bingUnavailable: "Can't load the Bing wallpaper right now. Try again later.",
            bingHint:
                "Switches to Bing's daily image automatically. The image is cached locally, so it still shows offline.",
            urlAria: 'Background image URL',
            urlHint:
                'Supports direct http(s) links. The image is also cached locally, so the old one still shows if the URL stops working.',
            chooseImage: 'Choose image',
            imageTypes: (maxMb: number) => `PNG / JPEG / WebP / GIF / AVIF, up to ${maxMb} MB`,
            uploadHint: (maxMb: number) =>
                `Images stay on this device (IndexedDB); they are never uploaded or sent over the network. The limit is ${maxMb} MB per image.`,
            usedFile: (name: string) => `Using ${name}`,
            uploadFailed: 'Upload failed',
            uploadEmpty: 'This file is empty',
            uploadTooLarge: (maxMb: number) =>
                `This image is too large. Choose one that is ${maxMb} MB or smaller.`,
            uploadUnsupported: 'Only PNG / JPEG / WebP / GIF / AVIF are supported',
            invalidUrl: 'Enter an image URL starting with http(s)',
        },

        layout: {
            sizeCard: 'Size and spacing',
            cellSize: 'Cell size',
            gap: 'Gap',
            paddingX: 'Horizontal padding',
            paddingTop: 'Top distance',
            cellSizeHint: 'The side length of one cell; icons and titles inside scale with it.',
            gapHint: 'The horizontal and vertical distance between adjacent cells.',
            paddingXHint:
                'The distance between the cell area and the left and right edges of the page, at least 100px.',
            paddingTopHint:
                'The distance from the top of the page to the cell area; also the height of the strip that holds the search box.',
            railCard: 'Page rail',
            railLeft: 'Left',
            railRight: 'Right',
            railHint:
                'The page rail sits on one side of the new tab page. It stays hidden and slides out when the pointer reaches that side; click an icon to switch pages, or the button at the bottom to add one.',
            reset: 'Reset to defaults',
            autoSaveHint: 'Changes are saved automatically; open new tab pages update too.',
        },

        zen: {
            startCard: 'Startup',
            defaultOn: 'Start automatically',
            defaultOnHint: 'Enter Zen mode when the new tab page opens; press Esc to exit.',
            idle: 'Auto-enter when idle',
            idleAria: 'Idle seconds',
            idleHint: 'Enter Zen mode after this much inactivity on the home page; 0 disables it.',
            idleSeconds: (seconds: number) => (seconds <= 0 ? 'Off' : `${seconds}s`),
            timeCard: 'Time',
            clockStyle: 'Clock style',
            clockStyleHint: 'Only the default style is available now; more will come later.',
            defaultStyle: 'Default',
            hour12: '12-hour clock',
            hour12Hint: 'Turn off for a 24-hour clock.',
            showSeconds: 'Show seconds',
            showSecondsHint: 'Include seconds after the time.',
            contentCard: 'Content',
            showTime: 'Show time',
            showTimeHint: 'The large clock in the center of Zen mode.',
            showDate: 'Show date',
            showDateHint: 'The date and weekday below the time.',
            showGreeting: 'Show greeting',
            showGreetingHint: 'Greets you based on the time and uses the name from General.',
        },

        data: {
            cardTitle: 'Dashboard data',
            intro:
                "The dashboard only lives in this browser on this device; uninstalling the extension or switching devices won't bring it along. Export a JSON backup and import it when needed.",
            export: 'Export backup',
            import: 'Import backup',
            includes:
                "Backups include pages, icons, and settings (greeting, switches, new tab and settings page backgrounds, layout, Zen mode). Uploaded background images aren't in the JSON; re-upload them after switching devices.",
            exported: (pages: number, cells: number) =>
                `Exported ${count(pages, 'page', 'pages')} and ${count(cells, 'icon', 'icons')}, plus settings.`,
            importFailed: 'Import failed',
            exportFailed: 'Export failed',
            errorDetail: (what: string, detail: string) => `${what}: ${detail}`,
            dialogTitle: 'Import this backup?',
            dialogDescription:
                "This will overwrite the current pages, icons, and settings, and can't be undone. Export your current dashboard first.",
            dialogSummary: (pages: number, cells: number, hasSettings: boolean, exportedAt?: string) =>
                `This backup contains ${count(pages, 'page', 'pages')} and ${count(
                    cells,
                    'icon',
                    'icons',
                )}${hasSettings ? ', plus settings' : ''}${
                    exportedAt ? `, exported ${exportedAt}` : ''
                }.`,
            overwriteImport: 'Overwrite and import',
            imported: (pages: number, cells: number, hasSettings: boolean) =>
                `Imported ${count(pages, 'page', 'pages')} and ${count(
                    cells,
                    'icon',
                    'icons',
                )}${hasSettings ? ', plus settings' : ''}. Reopen the new tab page to see them.`,
            invalidJson: "This file isn't valid JSON",
            missingDashboard: "This file doesn't contain dashboard data",
        },
    },

    popup: {
        openNewTab: 'Open new tab',
        settings: 'Settings',
        enabled: 'AAATab is enabled on the new tab page.',
    },
};
