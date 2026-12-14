/**
 * 抽屉里图标面板的数据源。
 *
 * 全部是数据驱动的：加一个站点只要在某个分类的 `items` 里加一条，
 * 加一个分类就在 `CATEGORIES` 里加一项；页签、「全部」「最受喜爱」
 * 以及搜索都会自动跟着变，UI 不用改。
 *
 * 选站原则：只收国内网络可以直接访问的站点，不放需要代理的境外服务。
 * 标了 `favorite` 的站点同时出现在「最受喜爱」里，也是首屏预设的那一批
 * （见 `lib/dashboard/defaults.ts`）。
 */

import type { CatalogCategory, CatalogItem } from '@/types/drawer';

export const CATEGORIES: CatalogCategory[] = [
    {
        id: 'social',
        title: '社交',
        items: [
            { id: 'weibo', title: '微博', url: 'https://weibo.com', favorite: true },
            { id: 'zhihu', title: '知乎', url: 'https://www.zhihu.com', favorite: true },
            { id: 'douban', title: '豆瓣', url: 'https://www.douban.com', favorite: true },
            { id: 'tieba', title: '百度贴吧', url: 'https://tieba.baidu.com', favorite: true },
            { id: 'xiaohongshu', title: '小红书', url: 'https://www.xiaohongshu.com', favorite: true },
            { id: 'maimai', title: '脉脉', url: 'https://maimai.cn' },
        ],
    },
    {
        id: 'video',
        title: '视频',
        items: [
            { id: 'bilibili', title: '哔哩哔哩', url: 'https://www.bilibili.com', favorite: true },
            { id: 'douyin', title: '抖音', url: 'https://www.douyin.com', favorite: true },
            { id: 'kuaishou', title: '快手', url: 'https://www.kuaishou.com', favorite: true },
            { id: 'qq-video', title: '腾讯视频', url: 'https://v.qq.com', favorite: true },
            { id: 'iqiyi', title: '爱奇艺', url: 'https://www.iqiyi.com' },
            { id: 'youku', title: '优酷', url: 'https://www.youku.com' },
            { id: 'mgtv', title: '芒果TV', url: 'https://www.mgtv.com' },
            { id: 'ixigua', title: '西瓜视频', url: 'https://www.ixigua.com' },
            { id: 'yangshipin', title: '央视频', url: 'https://www.yangshipin.cn' },
        ],
    },
    {
        id: 'ai',
        title: 'AI',
        items: [
            { id: 'deepseek', title: 'DeepSeek', url: 'https://chat.deepseek.com', favorite: true },
            { id: 'doubao', title: '豆包', url: 'https://www.doubao.com', favorite: true },
            { id: 'tongyi', title: '通义千问', url: 'https://tongyi.aliyun.com' },
            { id: 'yiyan', title: '文心一言', url: 'https://yiyan.baidu.com' },
            { id: 'kimi', title: 'Kimi', url: 'https://kimi.moonshot.cn' },
            { id: 'chatglm', title: '智谱清言', url: 'https://chatglm.cn' },
            { id: 'yuanbao', title: '腾讯元宝', url: 'https://yuanbao.tencent.com' },
            { id: 'xinghuo', title: '讯飞星火', url: 'https://xinghuo.xfyun.cn' },
        ],
    },
    {
        id: 'shop',
        title: '购物',
        items: [
            { id: 'taobao', title: '淘宝', url: 'https://www.taobao.com', favorite: true },
            { id: 'jd', title: '京东', url: 'https://www.jd.com', favorite: true },
            { id: 'tmall', title: '天猫', url: 'https://www.tmall.com' },
            { id: 'pinduoduo', title: '拼多多', url: 'https://www.pinduoduo.com' },
            { id: 'vip', title: '唯品会', url: 'https://www.vip.com' },
            { id: 'goofish', title: '闲鱼', url: 'https://www.goofish.com' },
            { id: 'dewu', title: '得物', url: 'https://www.dewu.com' },
            { id: 'suning', title: '苏宁易购', url: 'https://www.suning.com' },
        ],
    },
    {
        id: 'news',
        title: '新闻',
        items: [
            { id: 'toutiao', title: '今日头条', url: 'https://www.toutiao.com' },
            { id: 'qq-news', title: '腾讯新闻', url: 'https://news.qq.com' },
            { id: 'sina-news', title: '新浪新闻', url: 'https://news.sina.com.cn' },
            { id: 'netease-news', title: '网易新闻', url: 'https://news.163.com' },
            { id: 'thepaper', title: '澎湃新闻', url: 'https://www.thepaper.cn' },
            { id: 'jiemian', title: '界面新闻', url: 'https://www.jiemian.com' },
            { id: '36kr', title: '36氪', url: 'https://36kr.com' },
            { id: 'ithome', title: 'IT之家', url: 'https://www.ithome.com' },
            { id: 'huxiu', title: '虎嗅', url: 'https://www.huxiu.com' },
        ],
    },
    {
        id: 'music',
        title: '音乐',
        items: [
            { id: 'netease-music', title: '网易云音乐', url: 'https://music.163.com', favorite: true },
            { id: 'qq-music', title: 'QQ音乐', url: 'https://y.qq.com' },
            { id: 'kugou', title: '酷狗音乐', url: 'https://www.kugou.com' },
            { id: 'kuwo', title: '酷我音乐', url: 'https://www.kuwo.cn' },
            { id: 'migu', title: '咪咕音乐', url: 'https://music.migu.cn' },
        ],
    },
    {
        id: 'tools',
        title: '工具',
        items: [
            { id: 'baidupan', title: '百度网盘', url: 'https://pan.baidu.com' },
            { id: 'quark', title: '夸克网盘', url: 'https://pan.quark.cn' },
            { id: 'tencent-docs', title: '腾讯文档', url: 'https://docs.qq.com' },
            { id: 'feishu', title: '飞书', url: 'https://www.feishu.cn' },
            { id: 'dingtalk', title: '钉钉', url: 'https://www.dingtalk.com' },
            { id: 'wps', title: 'WPS', url: 'https://www.wps.cn' },
            { id: 'shimo', title: '石墨文档', url: 'https://shimo.im' },
            { id: 'youdao', title: '有道翻译', url: 'https://fanyi.youdao.com' },
            { id: 'qqmail', title: 'QQ邮箱', url: 'https://mail.qq.com' },
            { id: 'mail163', title: '163邮箱', url: 'https://mail.163.com' },
        ],
    },
    {
        id: 'read',
        title: '阅读',
        items: [
            { id: 'weread', title: '微信读书', url: 'https://weread.qq.com' },
            { id: 'douban-book', title: '豆瓣读书', url: 'https://book.douban.com' },
            { id: 'qidian', title: '起点中文网', url: 'https://www.qidian.com' },
            { id: 'jjwxc', title: '晋江文学城', url: 'https://www.jjwxc.net' },
            { id: 'fanqie', title: '番茄小说', url: 'https://fanqienovel.com' },
        ],
    },
    {
        id: 'learn',
        title: '学习',
        items: [
            { id: 'mooc', title: '中国大学MOOC', url: 'https://www.icourse163.org' },
            { id: 'xuetang', title: '学堂在线', url: 'https://www.xuetangx.com' },
            { id: 'open163', title: '网易公开课', url: 'https://open.163.com' },
            { id: 'study163', title: '网易云课堂', url: 'https://study.163.com' },
            { id: 'geektime', title: '极客时间', url: 'https://time.geekbang.org' },
        ],
    },
    {
        id: 'search',
        title: '搜索',
        items: [
            { id: 'baidu', title: '百度', url: 'https://www.baidu.com', favorite: true },
            { id: 'sogou', title: '搜狗搜索', url: 'https://www.sogou.com' },
            { id: 'so', title: '360搜索', url: 'https://www.so.com' },
            { id: 'toutiao-search', title: '头条搜索', url: 'https://so.toutiao.com' },
        ],
    },
    {
        id: 'dev',
        title: '开发',
        items: [
            { id: 'gitee', title: 'Gitee', url: 'https://gitee.com' },
            { id: 'juejin', title: '掘金', url: 'https://juejin.cn' },
            { id: 'csdn', title: 'CSDN', url: 'https://www.csdn.net' },
            { id: 'cnblogs', title: '博客园', url: 'https://www.cnblogs.com' },
            { id: 'oschina', title: '开源中国', url: 'https://www.oschina.net' },
            { id: 'segmentfault', title: 'SegmentFault', url: 'https://segmentfault.com' },
            { id: 'infoq', title: 'InfoQ', url: 'https://www.infoq.cn' },
        ],
    },
    {
        id: 'cloud',
        title: '云服务',
        items: [
            { id: 'aliyun', title: '阿里云', url: 'https://www.aliyun.com' },
            { id: 'tencent-cloud', title: '腾讯云', url: 'https://cloud.tencent.com' },
            { id: 'huawei-cloud', title: '华为云', url: 'https://www.huaweicloud.com' },
            { id: 'baidu-cloud', title: '百度智能云', url: 'https://cloud.baidu.com' },
            { id: 'qiniu', title: '七牛云', url: 'https://www.qiniu.com' },
            { id: 'ucloud', title: 'UCloud', url: 'https://www.ucloud.cn' },
        ],
    },
    {
        id: 'life',
        title: '生活',
        items: [
            { id: 'meituan', title: '美团', url: 'https://www.meituan.com', favorite: true },
            { id: 'dianping', title: '大众点评', url: 'https://www.dianping.com' },
            { id: 'eleme', title: '饿了么', url: 'https://www.ele.me' },
            { id: '58', title: '58同城', url: 'https://www.58.com' },
            { id: 'lianjia', title: '链家', url: 'https://www.lianjia.com' },
            { id: 'ke', title: '贝壳找房', url: 'https://www.ke.com' },
            { id: 'amap', title: '高德地图', url: 'https://www.amap.com' },
        ],
    },
    {
        id: 'travel',
        title: '出行',
        items: [
            { id: '12306', title: '铁路12306', url: 'https://www.12306.cn' },
            { id: 'ctrip', title: '携程', url: 'https://www.ctrip.com' },
            { id: 'qunar', title: '去哪儿', url: 'https://www.qunar.com' },
            { id: 'fliggy', title: '飞猪', url: 'https://www.fliggy.com' },
        ],
    },
    {
        id: 'game',
        title: '游戏',
        items: [
            { id: 'mihoyo', title: '米哈游', url: 'https://www.mihoyo.com' },
            { id: 'tencent-game', title: '腾讯游戏', url: 'https://game.qq.com' },
            { id: 'netease-game', title: '网易游戏', url: 'https://game.163.com' },
            { id: 'taptap', title: 'TapTap', url: 'https://www.taptap.cn' },
            { id: '4399', title: '4399小游戏', url: 'https://www.4399.com' },
            { id: 'gamersky', title: '游民星空', url: 'https://www.gamersky.com' },
        ],
    },
    {
        id: 'finance',
        title: '金融',
        items: [
            { id: 'alipay', title: '支付宝', url: 'https://www.alipay.com' },
            { id: 'eastmoney', title: '东方财富', url: 'https://www.eastmoney.com' },
            { id: '10jqka', title: '同花顺', url: 'https://www.10jqka.com.cn' },
            { id: 'xueqiu', title: '雪球', url: 'https://xueqiu.com' },
            { id: 'cmbchina', title: '招商银行', url: 'https://www.cmbchina.com' },
        ],
    },
];

/** 「最受喜爱」：所有分类里标了 favorite 的。 */
export const FAVORITE_ITEMS: CatalogItem[] = CATEGORIES.flatMap((category) =>
    category.items.filter((item) => item.favorite),
);

/** 「全部」：所有分类的并集，保持分类顺序。 */
export const ALL_ITEMS: CatalogItem[] = CATEGORIES.flatMap((category) => category.items);
