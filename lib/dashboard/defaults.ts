import type { DashboardData, LinkCell } from '@/types/dashboard';

/**
 * 首屏预设。
 *
 * 第一次打开（存储里还没有 `dashboard` 这一条）时由 `storage.ts` 的 `init`
 * 种一次，之后就当普通看板用：可以删、可以改、可以加，不会再被覆盖。
 *
 * 顺序就是首页从左到右的顺序；图标一律交给 favicon 解析，不写死 `icon`，
 * 这样和抽屉目录里同一个站点能用同一份图标缓存。
 */
function presetLink(id: string, title: string, url: string): LinkCell {
    return {
        id: `cell-link-${id}`,
        kind: 'link',
        title,
        url,
        grid: { x: 0, y: 0, w: 1, h: 1 },
    };
}

/** 用户点名的 7 个 + 国内常用站点，凑一排多一点（宽度不同，实际换行位置也不同）。 */
const PRESET_CELLS: LinkCell[] = [
    presetLink('bilibili', '哔哩哔哩', 'https://www.bilibili.com'),
    presetLink('zhihu', '知乎', 'https://www.zhihu.com'),
    presetLink('douyin', '抖音', 'https://www.douyin.com'),
    presetLink('baidu', '百度', 'https://www.baidu.com'),
    presetLink('tieba', '百度贴吧', 'https://tieba.baidu.com'),
    presetLink('deepseek', 'DeepSeek', 'https://chat.deepseek.com'),
    presetLink('doubao', '豆包', 'https://www.doubao.com'),
    presetLink('weibo', '微博', 'https://weibo.com'),
    presetLink('xiaohongshu', '小红书', 'https://www.xiaohongshu.com'),
    presetLink('taobao', '淘宝', 'https://www.taobao.com'),
    presetLink('jd', '京东', 'https://www.jd.com'),
    presetLink('netease-music', '网易云音乐', 'https://music.163.com'),
    presetLink('qq-video', '腾讯视频', 'https://v.qq.com'),
    presetLink('douban', '豆瓣', 'https://www.douban.com'),
    presetLink('kuaishou', '快手', 'https://www.kuaishou.com'),
    presetLink('meituan', '美团', 'https://www.meituan.com'),
];

const DEFAULT_DASHBOARD: DashboardData = {
    schemaVersion: 2,
    activePageId: 'home',
    pages: [{ id: 'home', title: '第一页', cells: PRESET_CELLS }],
};

export function createDefaultDashboard(): DashboardData {
    return structuredClone(DEFAULT_DASHBOARD);
}
