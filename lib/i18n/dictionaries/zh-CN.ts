/**
 * 简体中文文案，也是所有语言的类型基准。
 *
 * 不要给这个对象加 `as const`：英文词典按 `Messages` 对齐，字面量类型会让
 * 英文值无法赋给中文的字面量。
 */
export const zhCN = {
    common: {
        cancel: '取消',
        confirm: '确定',
        close: '关闭',
        apply: '应用',
        back: '返回',
        done: '完成',
        reset: '重置',
        delete: '删除',
        settings: '设置',
        friend: '朋友',
        unnamed: '未命名',
    },

    newtab: {
        title: '新标签页',
        search: '搜索',
        home: '主页',
        settingsTitle: '设置',
        openSettingsAria: '打开设置',

        rail: {
            ariaLabel: '页面栏',
            add: '添加主页',
            pageName: (number: number) => `第 ${number} 页`,
            addTitle: '添加主页',
            addHint: '输入标题，或点一个图标；点图标会把标题换成图标名称。',
            titleLabel: '标题',
            titlePlaceholder: '主页标题',
            iconLabel: '图标',
            create: '添加',
        },

        pageIcons: {
            home: '主页',
            sites: '管理网站',
            aiOffice: 'AI办公',
            aiTools: 'AI工具',
            network: '网络',
            dev: '开发',
            bookmarks: '收藏',
        },

        menu: {
            addIcon: '添加图标',
            addWidget: '添加小组件',
            randomWallpaper: '随机壁纸',
            downloadWallpaper: '下载壁纸',
            editHome: '编辑主页',
            zenMode: '禅模式',
            searchIcon: '搜索图标',
        },

        cell: {
            openCurrent: '当前页打开',
            openNew: '新标签打开',
            editIcon: '编辑图标',
            delete: '删除',
            deleteAria: '删除 cell',
            missing: '这个 cell 已经不在了。',
            unsupportedWidget: '未实现的小组件',
        },

        drawer: {
            addTitle: '添加图标',
            editTitle: '编辑图标',
            missingCell: '这个 cell 已经不在了。',
        },

        add: {
            custom: '自定义',
            addWidget: '添加组件',
            addWidgetPending: '添加组件（待实现）',
            searchIcons: '搜索图标',
            searchIconsAria: '搜索图标',
            noIcons: '没有匹配的图标',
            all: '全部',
            favorites: '最受喜爱',
            openInNewTab: (url: string) => `新标签打开 ${url}`,
        },

        custom: {
            addTitle: '自定义添加',
            back: '返回',
            done: '完成',
            url: '链接地址',
            name: '名称',
            namePlaceholder: '名称',
            onlineTab: '在线图标',
            solidTab: '纯色图标',
            uploadTab: '本地上传',
            loading: '正在查找图标…',
            noIconsWithUrl: '没有找到图标，保存后会按地址自动解析',
            noIconsNoUrl: '输入地址后自动查找图标',
            hint: '点图标可以剪裁并使用它；不选的话，保存后按地址自动取图标。',
            cropAria: (url: string) => `剪裁图标 ${url}`,
            color: '颜色',
            colorAria: (color: string) => `颜色 ${color}`,
            iconText: '图标位文字',
            iconTextPlaceholder: '例如 G',
            iconTextAria: '图标位文字',
            preview: '预览',
            uploadUnsupported: '本地上传暂未支持',
        },

        crop: {
            title: '图标剪裁',
            description: '拖动四角调整裁剪范围，拖动框内整体移动，点确定后应用到这张图标。',
            rotate: '旋转',
            reset: '重置',
            zoomOut: '缩小',
            zoomIn: '放大',
            confirm: '确定',
        },

        zen: {
            ariaLabel: '禅模式',
            greetings: {
                lateNight: '夜深了',
                morning: '早上好',
                forenoon: '上午好',
                noon: '中午好',
                afternoon: '下午好',
                evening: '晚上好',
            },
            greetingLine: (greeting: string, name: string) => `${greeting}，${name}`,
            exitHint: '按 Esc 退出禅模式',
        },
    },

    options: {
        title: 'AAATab 设置',

        tabs: {
            general: '常规',
            background: '背景',
            layout: '主页布局',
            zen: '禅模式',
            language: '语言',
            data: '数据',
        },

        shell: {
            closeMenu: '关闭菜单',
            openMenu: '打开菜单',
            navAria: '设置导航',
            settings: '设置',
            subtitle: '自定义你的新标签页。修改会自动保存。',
        },

        general: {
            cardTitle: '问候',
            nameLabel: '你的名字',
            namePlaceholder: '朋友',
            nameHint: '留空时，新标签页和禅模式会称呼你为“朋友”。',
            iconCardTitle: '设置图标',
            cornerTopLeft: '左上',
            cornerTopRight: '右上',
            cornerBottomLeft: '左下',
            cornerBottomRight: '右下',
            iconHint: '设置图标停在主页的四个角之一，默认左下；平时半透明，鼠标移上去变清晰。',
        },

        language: {
            cardTitle: '界面语言',
            system: '跟随系统',
            native: {
                zhCN: '简体中文',
                en: 'English',
            },
            hint: '界面语言会应用到新标签页、设置页和弹出面板。「跟随系统」使用浏览器语言，不支持的语言会回退到 English。',
        },

        background: {
            cardTitle: '新标签页背景',
            optionsCardTitle: '设置页背景',
            tabs: {
                default: '默认',
                solid: '纯色',
                bing: '必应',
                url: '地址',
                upload: '上传',
            },
            defaultHint: '沿用内置的深色渐变背景，不做任何覆盖。',
            solidAria: (color: string) => `背景色 ${color}`,
            solidHint: '选中的颜色会铺满整个页面，内容浮在上面。',
            bingLoading: '正在取今天的必应壁纸…',
            bingUnavailable: '暂时取不到必应壁纸，稍后再试',
            bingHint: '每天自动换成必应首页的每日一图。图片下载一次后本地也留一份，断网时仍能显示。',
            urlAria: '背景图片地址',
            urlHint: '支持 http(s) 直链。图片同样会在本地留一份，地址失效时还能看到旧图。',
            chooseImage: '选择图片',
            imageTypes: (maxMb: number) => `PNG / JPEG / WebP / GIF / AVIF，${maxMb}MB 以内`,
            uploadHint: (maxMb: number) =>
                `图片只存在这台设备上（IndexedDB），不上传、不联网。单张上限 ${maxMb}MB。`,
            usedFile: (name: string) => `已使用 ${name}`,
            uploadFailed: '上传失败',
            uploadEmpty: '这个文件是空的',
            uploadTooLarge: (maxMb: number) => `图片太大了，请选 ${maxMb}MB 以内的`,
            uploadUnsupported: '只支持 PNG / JPEG / WebP / GIF / AVIF',
            invalidUrl: '请填一个 http(s) 开头的图片地址',
        },

        layout: {
            sizeCard: '尺寸与留白',
            cellSize: '格子大小',
            gap: '格子间距',
            paddingX: '左右留白',
            paddingTop: '顶部距离',
            cellSizeHint: '单个格子的边长；格子里的图标和标题会跟着同比例缩放。',
            gapHint: '相邻格子之间的横向、纵向距离。',
            paddingXHint: '格子区域距离页面左右两边的距离，最小 100px。',
            paddingTopHint: '格子区域距离页面顶部的距离，也是搜索框所在那条区域的高度。',
            railCard: '页面栏',
            railLeft: '左侧',
            railRight: '右侧',
            railHint:
                '页面栏停在新标签页的一侧，默认隐藏，鼠标移到这一侧时滑出；点图标切换页面，底部按钮添加主页。',
            reset: '恢复默认',
            autoSaveHint: '修改会自动保存；已经打开的新标签页会同步更新。',
        },

        zen: {
            startCard: '启动',
            defaultOn: '默认启动',
            defaultOnHint: '打开新标签页时直接进入禅模式，按 Esc 退出。',
            idle: '空闲自动进入',
            idleAria: '空闲秒数',
            idleHint: '主页超过这个时间没有操作就进入禅模式；0 表示不自动进入。',
            idleSeconds: (seconds: number) => (seconds <= 0 ? '关闭' : `${seconds} 秒`),
            timeCard: '时间',
            clockStyle: '时间风格',
            clockStyleHint: '目前只有默认风格，更多风格以后再加。',
            defaultStyle: '默认',
            hour12: '12 小时制',
            hour12Hint: '关闭时为 24 小时制。',
            showSeconds: '显示秒',
            showSecondsHint: '时间后面带秒数。',
            contentCard: '显示内容',
            showTime: '显示时间',
            showTimeHint: '禅模式中央的大号时间。',
            showDate: '显示日期',
            showDateHint: '时间下方的日期和星期。',
            showGreeting: '显示问候语',
            showGreetingHint: '根据时间显示问候，并使用「常规」里设置的名字。',
        },

        data: {
            cardTitle: '看板数据',
            intro: '看板只存在这台设备的浏览器里，卸载扩展或换设备就带不走。导出一份 JSON 作为备份，需要时再导入回来。',
            export: '导出备份',
            import: '导入备份',
            includes:
                '备份包含页面、图标和设置（问候语、开关、新标签页与设置页背景、主页布局、禅模式）。上传的背景图片本体不在 JSON 里，换设备后需要重新上传。',
            exported: (pages: number, cells: number) => `已导出 ${pages} 页、${cells} 个图标和设置。`,
            importFailed: '导入失败',
            exportFailed: '导出失败',
            errorDetail: (what: string, detail: string) => `${what}：${detail}`,
            dialogTitle: '导入这份备份？',
            dialogDescription: '会覆盖当前的页面、图标和设置，且无法撤销。建议先导出一份现在的看板。',
            dialogSummary: (
                pages: number,
                cells: number,
                hasSettings: boolean,
                exportedAt?: string,
            ) =>
                `备份里有 ${pages} 页、${cells} 个图标${hasSettings ? '和设置' : ''}${
                    exportedAt ? `，导出于 ${exportedAt}` : ''
                }。`,
            overwriteImport: '覆盖并导入',
            imported: (pages: number, cells: number, hasSettings: boolean) =>
                `已导入 ${pages} 页、${cells} 个图标${
                    hasSettings ? '和设置' : ''
                }，重新打开新标签页即可看到。`,
            invalidJson: '文件不是合法的 JSON',
            missingDashboard: '文件里没有看板数据',
        },
    },

    popup: {
        openNewTab: '打开新标签页',
        settings: '设置',
        enabled: '新标签页已启用 AAATab。',
    },
};

/** 所有文案的结构类型；其他语言必须与它完全一致。 */
export type Messages = typeof zhCN;
