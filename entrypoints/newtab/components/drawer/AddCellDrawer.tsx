import { Globe, Plus, Sparkles } from '@lucide/solid';
import { For, Show, createMemo, createSignal, onSettled } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { GRID_CELL_SIZE } from '@/types/dashboard';
import type { CatalogItem } from '@/types/drawer';
import CellIcon from '../cells/CellIcon';
import { ALL_ITEMS, CATEGORIES, FAVORITE_ITEMS } from '../../utils/catalog';

const ALL_TAB = 'all';
const FAVORITE_TAB = 'favorite';

interface TabGroup {
    id: string;
    /** 分类页签用目录数据里的标题；「全部」「最受喜爱」只有 `titleKey`。 */
    title?: string;
    titleKey?: MessageKey;
    items: CatalogItem[];
}

/** 页签 = 「全部」+「最受喜爱」+ 各分类。 */
const TAB_GROUPS: TabGroup[] = [
    { id: ALL_TAB, titleKey: 'newtab.add.all', items: ALL_ITEMS },
    {
        id: FAVORITE_TAB,
        titleKey: 'newtab.add.favorites',
        items: FAVORITE_ITEMS,
    },
    ...CATEGORIES.map((category) => ({
        id: category.id,
        title: category.title,
        items: category.items,
    })),
];

/** 按关键词过滤图标；关键词为空时原样返回，省掉一次遍历。 */
function searchItems(items: CatalogItem[], query: string): CatalogItem[] {
    const keyword = query.trim().toLowerCase();
    if (!keyword) return items;

    return items.filter(
        (item) => item.title.toLowerCase().includes(keyword) || item.url.toLowerCase().includes(keyword),
    );
}

interface AddCellDrawerProps {
    /** 点某个图标：把它作为一个 link cell 加到当前页。 */
    onAddLink: (item: CatalogItem) => void;
    /** 打开「自定义添加」二级页面。 */
    onCustom: () => void;
}

/**
 * 「添加」抽屉的内容：两个入口按钮 + 搜索 + 分类页签 + 图标网格。
 *
 * 滚动由图标网格自己负责（抽屉本身不滚），符合"抽屉不要滚动条"的约束。
 */
export default function AddCellDrawer(props: AddCellDrawerProps) {
    const { t } = useI18n();
    const [query, setQuery] = createSignal('');
    const [tab, setTab] = createSignal(ALL_TAB);

    /** 页签条左右两边还有没有没露出来的内容，决定要不要画边缘阴影。 */
    const [edges, setEdges] = createSignal({ left: false, right: false });

    /** 页签条：隐藏滚动条，但可以按住拖动来滑动。 */
    let tabStrip: HTMLDivElement | undefined;
    let sliding: { startX: number; startLeft: number; moved: boolean } | null = null;

    const scroller = () => tabStrip?.firstElementChild as HTMLElement | undefined;

    const updateEdges = () => {
        const list = scroller();
        if (!list) return;

        const remaining = list.scrollWidth - list.clientWidth - list.scrollLeft;
        setEdges({ left: list.scrollLeft > 1, right: remaining > 1 });
    };

    onSettled(() => {
        const list = scroller();
        if (!list) return;

        list.addEventListener('scroll', updateEdges, { passive: true });

        // 抽屉宽度变化（打开、窗口缩放）会改变可滚动量，阴影跟着重算。
        const observer = new ResizeObserver(updateEdges);
        observer.observe(list);
        updateEdges();

        return () => {
            list.removeEventListener('scroll', updateEdges);
            observer.disconnect();
        };
    });

    const startSlide = (event: PointerEvent) => {
        if (event.button !== 0) return;
        const element = scroller();
        if (!element) return;

        sliding = { startX: event.clientX, startLeft: element.scrollLeft, moved: false };
    };

    const slide = (event: PointerEvent) => {
        if (!sliding) return;
        const element = scroller();
        if (!element) return;

        const delta = event.clientX - sliding.startX;
        if (Math.abs(delta) > 4) sliding.moved = true;
        element.scrollLeft = sliding.startLeft - delta;
    };

    const endSlide = () => {
        // 拖动过的那一次，不要在 pointerup 之后的 click 里切换页签。
        // 加一个自解除：拖动没有产生 click 时，别把这个拦截留到下一次点击。
        if (sliding?.moved) {
            const swallow = (event: Event) => {
                event.stopPropagation();
                event.preventDefault();
            };
            document.addEventListener('click', swallow, { capture: true, once: true });
            window.setTimeout(
                () => document.removeEventListener('click', swallow, { capture: true }),
                300,
            );
        }
        sliding = null;
    };

    /**
     * 点击页签时把它滚到中间（类似 swiper）。
     *
     * 一律居中，靠 clamp 收边：左边的页签没有足够的滚动余量，自然就停在
     * scrollLeft = 0，不会硬挤出空白。
     */
    const tabAt = (value: string) => {
        const list = scroller();
        if (!list) return null;

        const index = TAB_GROUPS.findIndex((group) => group.id === value);
        const tab = list.querySelectorAll<HTMLElement>('[role="tab"]')[index];
        if (!tab) return null;

        return { list, tab, listBox: list.getBoundingClientRect(), tabBox: tab.getBoundingClientRect() };
    };

    const applyCenter = (value: string) => {
        const hit = tabAt(value);
        if (!hit) return;

        const { list, listBox, tabBox } = hit;
        const centered =
            list.scrollLeft + (tabBox.left - listBox.left) - (listBox.width - tabBox.width) / 2;

        list.scrollTo({
            left: Math.min(Math.max(centered, 0), list.scrollWidth - list.clientWidth),
            behavior: 'smooth',
        });
    };

    return (
        <div class="flex min-h-0 flex-1 flex-col gap-6 p-4">
            <div class="grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" onClick={props.onCustom}>
                    <Sparkles size={14} />
                    {t('newtab.add.custom')}
                </Button>
                {/* 添加到小组件还没做，先占位。 */}
                <Button
                    variant="outline"
                    size="sm"
                    disabled
                    title={t('newtab.add.addWidgetPending')}
                >
                    <Plus size={14} />
                    {t('newtab.add.addWidget')}
                </Button>
            </div>

            <Input
                value={query()}
                onInput={(event) => setQuery(event.currentTarget.value)}
                placeholder={t('newtab.add.searchIcons')}
                aria-label={t('newtab.add.searchIconsAria')}
                /* 组件默认聚焦是 3px ring，搜索框这里收细到 1px。 */
                class="h-9 focus-visible:ring-1"
            />

            <Tabs
                value={tab()}
                onValueChange={(value) => setTab(value ?? ALL_TAB)}
                class="min-h-0 flex-1 gap-0"
            >
                {/*
                 * 页签条横向滑动：no-scrollbar 隐藏滚动条，pointer 拖动带动 scrollLeft。
                 * 不 setPointerCapture，否则普通点击会被劫持、页签选不中。
                 */}
                <div
                    ref={(element) => {
                        tabStrip = element;
                    }}
                    class="relative w-full select-none"
                    onPointerDown={startSlide}
                    onPointerMove={slide}
                    onPointerUp={endSlide}
                    onPointerLeave={endSlide}
                >
                    <TabsList class="tab-strip w-full justify-start gap-0 overflow-x-auto no-scrollbar rounded-none bg-transparent p-0 group-data-horizontal/tabs:h-9">
                        <For each={TAB_GROUPS}>
                            {(group) => (
                                <TabsTrigger
                                    value={group.id}
                                    class="cell-tab"
                                    onClick={() => {
                                        // 等 SDK 自己那次"滚进视野"结束后再居中，免得被它覆盖。
                                        window.setTimeout(() => applyCenter(group.id), 0);
                                    }}
                                >
                                    {group.titleKey ? t(group.titleKey) : group.title}
                                </TabsTrigger>
                            )}
                        </For>
                    </TabsList>

                    {/* 左右还有内容时压一层深色渐隐，提示可以继续滑。 */}
                    <Show when={edges().left}>
                        <div class="pointer-events-none absolute inset-y-0 left-0 z-10 w-6 bg-linear-to-r from-background to-transparent" />
                    </Show>
                    <Show when={edges().right}>
                        <div class="pointer-events-none absolute inset-y-0 right-0 z-10 w-6 bg-linear-to-l from-background to-transparent" />
                    </Show>
                </div>

                <For each={TAB_GROUPS}>
                    {(group) => {
                        /*
                         * 每个页签自己一份过滤结果：搜索框每敲一个字只跑一遍过滤，
                         * 而不是「渲染 + 空态判断」各跑一遍。
                         */
                        const items = createMemo(() => searchItems(group.items, query()));

                        return (
                            <TabsContent value={group.id} class="min-h-0 overflow-y-auto scrollbar-thin">
                                <Show
                                    when={items().length > 0}
                                    fallback={
                                        <p class="px-1 py-6 text-center text-xs text-muted-foreground">
                                            {t('newtab.add.noIcons')}
                                        </p>
                                    }
                                >
                                    <div class="grid grid-cols-2 gap-3 pt-4">
                                        <For each={items()}>
                                            {(item) => (
                                                <div
                                                    class="group relative rounded-3xl bg-foreground/5 transition-colors hover:bg-foreground/10 focus-within:bg-foreground/10"
                                                    style={`height: ${GRID_CELL_SIZE}px`}
                                                >
                                                    <button
                                                        type="button"
                                                        class="flex h-full w-full flex-col items-center justify-center gap-1 rounded-3xl p-2 text-center focus-visible:outline-none"
                                                        title={item.url}
                                                        onClick={() => props.onAddLink(item)}
                                                    >
                                                        <span class="relative grid size-15 flex-none place-items-center text-primary">
                                                            <CellIcon
                                                                icon={{ kind: 'favicon' }}
                                                                url={item.url}
                                                                size={60}
                                                                preview
                                                            />
                                                            {/* 悬停时盖在图标上的「+」，提示点这一格是添加。方角是为了和图标外框完全重合。 */}
                                                            <span class="pointer-events-none absolute inset-0 grid place-items-center bg-background/65 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                                                                <Plus size={26} class="text-foreground" />
                                                            </span>
                                                        </span>
                                                        <span class="block h-5 w-full mt-1 truncate text-xs font-medium leading-5 text-foreground">
                                                            {item.title}
                                                        </span>
                                                    </button>

                                                    {/* 右上角：默认藏起来，鼠标进到格子里才出现；悬停它本身才变蓝。 */}
                                                    <a
                                                        class="pointer-events-none absolute right-1.5 top-1.5 z-10 grid size-6 place-items-center rounded-full text-muted-foreground opacity-0 transition group-hover:pointer-events-auto group-hover:opacity-100 hover:text-primary focus-visible:pointer-events-auto focus-visible:text-primary focus-visible:opacity-100 focus-visible:outline-none"
                                                        href={item.url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        title={t('newtab.add.openInNewTab', item.url)}
                                                        aria-label={t('newtab.add.openInNewTab', item.url)}
                                                    >
                                                        <Globe size={13} />
                                                    </a>
                                                </div>
                                            )}
                                        </For>
                                    </div>
                                </Show>
                            </TabsContent>
                        );
                    }}
                </For>
            </Tabs>
        </div>
    );
}
