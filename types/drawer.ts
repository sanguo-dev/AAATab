import type { IconSource } from './dashboard';

/** 抽屉图标面板里的一项：点它就作为一个 link cell 加进当前页。 */
export interface CatalogItem {
    /** 稳定的 id，用来做列表 key，不参与渲染。 */
    id: string;
    title: string;
    url: string;
    /** 是否出现在「最受喜爱」里。 */
    favorite?: boolean;
}

export interface CatalogCategory {
    id: string;
    title: string;
    items: CatalogItem[];
}

/** 「自定义添加 / 编辑图标」页面完成时往上抛的草稿，由页面层决定新建还是更新。 */
export interface CustomIconDraft {
    title: string;
    url: string;
    icon?: IconSource;
}
