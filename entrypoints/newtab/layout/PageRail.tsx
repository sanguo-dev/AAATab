import { Plus } from '@lucide/solid';
import { For, Show, createSignal, onSettled } from 'solid-js';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useSettings } from '@/lib/SettingsProvider';
import { cn } from '@/lib/utils';
import type { DashboardPage } from '@/types/dashboard';

import { PAGE_ICON_BY_GLYPH, PAGE_ICON_OPTIONS } from '../utils/globalMenu';

/** 从窗口边缘算起的唤醒宽度（px）。 */
const WAKE_ZONE = 24;
/** 竖框的固定高度（px）。 */
const RAIL_HEIGHT = 800;

interface PageRailProps {
    pages: readonly DashboardPage[];
    index: number;
    onSelect: (index: number) => void;
    onCreate: (title: string, glyph?: string) => void;
}

/** 标题首字（或首字母）占位，页面还没选图标时用。 */
function initialOf(page: DashboardPage) {
    const [first] = [...page.title.trim()];
    return first?.toUpperCase() ?? '·';
}

/** 页面图标：优先用 dialog 里选中的 lucide 图标，没有就退回标题首字。 */
function PageGlyph(props: { page: DashboardPage }) {
    const option = () => (props.page.glyph ? PAGE_ICON_BY_GLYPH.get(props.page.glyph) : undefined);

    return (
        <Show
            when={option()}
            fallback={<span class="text-sm font-semibold">{initialOf(props.page)}</span>}
        >
            {(entry) => {
                const Icon = entry().icon;
                return <Icon size={20} />;
            }}
        </Show>
    );
}

/**
 * 竖向页面栏。
 *
 * 平时完全隐藏，指针移进它所在的区域（或贴到窗口边缘）时滑出；离开就收起。
 * 每个图标对应一个主页，当前页高亮，标题用 Tooltip 显示在框外；底部的加号
 * 打开新建主页的弹窗。
 */
export default function PageRail(props: PageRailProps) {
    const { settings } = useSettings();
    const { t } = useI18n();

    const side = () => settings().pageRailSide;
    const isRight = () => side() === 'right';

    /** 指针是否落在竖框或边缘唤醒区里。 */
    const [near, setNear] = createSignal(false);
    /** 键盘 Tab 进来时也要显示，否则焦点会落在一个看不见的按钮上。 */
    const [focused, setFocused] = createSignal(false);
    const awake = () => near() || focused();

    const [addOpen, setAddOpen] = createSignal(false);
    const [draftTitle, setDraftTitle] = createSignal('');
    const [draftGlyph, setDraftGlyph] = createSignal<string>();

    let railRef: HTMLElement | undefined;

    onSettled(() => {
        const onMove = (event: PointerEvent) => {
            // 指针位置直接和竖框的包围盒比：收起来时它仍有布局，能提前唤醒，
            // 也避免了「opacity 已经变了、pointerenter 还没来」的抖动。
            const rect = railRef?.getBoundingClientRect();
            const inside =
                !!rect &&
                event.clientX >= rect.left &&
                event.clientX <= rect.right &&
                event.clientY >= rect.top &&
                event.clientY <= rect.bottom;

            const nearEdge =
                side() === 'left'
                    ? event.clientX <= WAKE_ZONE
                    : event.clientX >= window.innerWidth - WAKE_ZONE;

            setNear(inside || nearEdge);
        };

        const hide = () => setNear(false);

        window.addEventListener('pointermove', onMove, { passive: true });
        document.documentElement.addEventListener('pointerleave', hide);
        window.addEventListener('blur', hide);

        return () => {
            window.removeEventListener('pointermove', onMove);
            document.documentElement.removeEventListener('pointerleave', hide);
            window.removeEventListener('blur', hide);
        };
    });

    /** 新建主页时的默认标题：第 N 页（跳过已有重名）。 */
    const nextPageName = () => {
        const titles = new Set(props.pages.map((page) => page.title));
        let number = props.pages.length + 1;
        while (titles.has(t('newtab.rail.pageName', number))) number += 1;
        return t('newtab.rail.pageName', number);
    };

    const openAdd = () => {
        setDraftTitle(nextPageName());
        setDraftGlyph(undefined);
        setAddOpen(true);
    };

    const createPage = () => {
        const title = draftTitle().trim();
        if (!title) return;

        props.onCreate(title, draftGlyph());
        setAddOpen(false);
    };

    return (
        <>
            <nav
                ref={(element) => {
                    railRef = element;
                }}
                class={cn(
                    'absolute top-1/2 z-30 flex w-14 -translate-y-1/2 flex-col rounded-2xl border border-border/60 bg-card/75 p-2 shadow-xl backdrop-blur-md transition-all duration-200',
                    side() === 'left' ? 'left-3' : 'right-3',
                    awake()
                        ? 'pointer-events-auto translate-x-0 opacity-100'
                        : 'pointer-events-none opacity-0',
                    !awake() && (side() === 'left' ? '-translate-x-3' : 'translate-x-3'),
                )}
                style={`height: ${RAIL_HEIGHT}px;`}
                aria-label={t('newtab.rail.ariaLabel')}
                onFocusIn={() => setFocused(true)}
                onFocusOut={(event) => {
                    const next = event.relatedTarget;
                    if (next instanceof Node && event.currentTarget.contains(next)) return;
                    setFocused(false);
                }}
            >
                <div class="flex min-h-0 flex-1 flex-col items-center gap-1 overflow-y-auto no-scrollbar">
                    <For each={props.pages}>
                        {(page, index) => {
                            const active = () => index() === props.index;

                            return (
                                <Tooltip>
                                    <TooltipTrigger
                                        render={(partProps) => (
                                            <button
                                                {...partProps}
                                                type="button"
                                                class={cn(
                                                    'grid size-10 place-items-center rounded-xl transition-colors',
                                                    active()
                                                        ? 'bg-primary text-primary-foreground'
                                                        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                                                )}
                                                aria-label={page.title}
                                                aria-current={active() ? 'page' : undefined}
                                                onClick={(event) => {
                                                    partProps.onClick?.(event);
                                                    props.onSelect(index());
                                                }}
                                            >
                                                <PageGlyph page={page} />
                                            </button>
                                        )}
                                    />
                                    <TooltipContent
                                        side={isRight() ? 'left' : 'right'}
                                        sideOffset={8}
                                    >
                                        {page.title}
                                    </TooltipContent>
                                </Tooltip>
                            );
                        }}
                    </For>
                </div>

                <div class="mt-1 shrink-0 border-t border-border/50 pt-2">
                    <button
                        type="button"
                        class="grid size-10 place-items-center rounded-xl text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                        title={t('newtab.rail.add')}
                        aria-label={t('newtab.rail.add')}
                        onClick={openAdd}
                    >
                        <Plus size={20} />
                    </button>
                </div>
            </nav>

            <Dialog open={addOpen()} onOpenChange={setAddOpen}>
                <DialogContent closeLabel={t('common.close')}>
                    <DialogHeader>
                        <DialogTitle>{t('newtab.rail.addTitle')}</DialogTitle>
                        <DialogDescription>{t('newtab.rail.addHint')}</DialogDescription>
                    </DialogHeader>

                    <div class="flex flex-col gap-4">
                        <div class="flex flex-col gap-2">
                            <Label for="page-title" class="text-sm font-medium text-foreground">
                                {t('newtab.rail.titleLabel')}
                            </Label>
                            <Input
                                id="page-title"
                                type="text"
                                value={draftTitle()}
                                maxlength="24"
                                autocomplete="off"
                                placeholder={t('newtab.rail.titlePlaceholder')}
                                onInput={(event) => setDraftTitle(event.currentTarget.value)}
                            />
                        </div>

                        <div class="flex flex-col gap-2">
                            <span class="text-sm font-medium text-foreground">
                                {t('newtab.rail.iconLabel')}
                            </span>
                            <div class="flex flex-wrap gap-2">
                                <For each={PAGE_ICON_OPTIONS}>
                                    {(option) => {
                                        const Icon = option.icon;

                                        return (
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                class={cn(
                                                    'size-10 rounded-xl',
                                                    draftGlyph() === option.glyph &&
                                                        'bg-primary/15 text-primary hover:bg-primary/20',
                                                )}
                                                title={t(option.titleKey)}
                                                aria-label={t(option.titleKey)}
                                                aria-pressed={
                                                    draftGlyph() === option.glyph ? 'true' : 'false'
                                                }
                                                onClick={() => {
                                                    setDraftGlyph(option.glyph);
                                                    setDraftTitle(t(option.titleKey));
                                                }}
                                            >
                                                <Icon size={20} />
                                            </Button>
                                        );
                                    }}
                                </For>
                            </div>
                        </div>
                    </div>

                    <DialogFooter>
                        <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>
                            {t('common.cancel')}
                        </Button>
                        <Button size="sm" disabled={!draftTitle().trim()} onClick={createPage}>
                            {t('newtab.rail.create')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
