import { Plus } from '@lucide/solid';
import { For, createSignal, onSettled } from 'solid-js';

import { useI18n } from '@/lib/i18n';
import { useSettings } from '@/lib/settings';
import { cn } from '@/lib/utils';
import type { DashboardPage } from '@/types/dashboard';

/** 从窗口边缘算起的唤醒宽度（px），照顾完全贴边时才想起用的场景。 */
const WAKE_ZONE = 24;

interface PageRailProps {
    pages: readonly DashboardPage[];
    index: number;
    onSelect: (index: number) => void;
    onAdd: () => void;
}

/**
 * 竖向页面栏。
 *
 * 平时完全隐藏，指针移进它所在的区域（或贴到窗口边缘）时滑出；离开就收起。
 * 每个图标对应一个主页，当前页高亮；底部的加号新建一页。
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

    /** 标题首字（或首字母）做占位图标，等以后有页面图标了再换。 */
    const initialOf = (page: DashboardPage) => {
        const [first] = [...page.title.trim()];
        return first?.toUpperCase() ?? '·';
    };

    return (
        <nav
            ref={(element) => {
                railRef = element;
            }}
            class={cn(
                'absolute top-1/2 z-30 flex max-h-[calc(100vh-3rem)] w-40 -translate-y-1/2 flex-col rounded-2xl border border-border/60 bg-card/75 p-1.5 shadow-xl backdrop-blur-md transition-all duration-200',
                side() === 'left' ? 'left-3' : 'right-3',
                awake()
                    ? 'pointer-events-auto translate-x-0 opacity-100'
                    : 'pointer-events-none opacity-0',
                !awake() && (side() === 'left' ? '-translate-x-3' : 'translate-x-3'),
            )}
            aria-label={t('newtab.rail.ariaLabel')}
            onFocusIn={() => setFocused(true)}
            onFocusOut={(event) => {
                const next = event.relatedTarget;
                if (next instanceof Node && event.currentTarget.contains(next)) return;
                setFocused(false);
            }}
        >
            <div class="flex min-h-0 flex-1 flex-col gap-1 overflow-y-auto no-scrollbar">
                <For each={props.pages}>
                    {(page, index) => {
                        const active = () => index() === props.index;

                        return (
                            <button
                                type="button"
                                class={cn(
                                    'flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-left transition-colors',
                                    isRight() && 'flex-row-reverse',
                                    active() ? 'bg-primary/10' : 'hover:bg-muted/60',
                                )}
                                title={page.title}
                                aria-label={page.title}
                                aria-current={active() ? 'page' : undefined}
                                onClick={() => props.onSelect(index())}
                            >
                                <span
                                    class={cn(
                                        'grid size-8 shrink-0 place-items-center rounded-lg text-xs font-semibold transition-colors',
                                        active()
                                            ? 'bg-primary text-primary-foreground'
                                            : 'bg-foreground/10 text-muted-foreground',
                                    )}
                                    aria-hidden="true"
                                >
                                    {initialOf(page)}
                                </span>
                                <span
                                    class={cn(
                                        'min-w-0 flex-1 truncate text-xs font-medium',
                                        isRight() ? 'text-right' : 'text-left',
                                        active() ? 'text-foreground' : 'text-muted-foreground',
                                    )}
                                >
                                    {page.title}
                                </span>
                            </button>
                        );
                    }}
                </For>
            </div>

            <div class="mt-1 shrink-0 border-t border-border/50 pt-1">
                <button
                    type="button"
                    class={cn(
                        'flex w-full items-center gap-2 rounded-xl px-2 py-1.5 text-muted-foreground transition-colors hover:bg-muted/60 hover:text-foreground',
                        isRight() ? 'flex-row-reverse' : 'text-left',
                    )}
                    title={t('newtab.rail.add')}
                    aria-label={t('newtab.rail.add')}
                    onClick={() => props.onAdd()}
                >
                    <span
                        class="grid size-8 shrink-0 place-items-center rounded-lg bg-foreground/10"
                        aria-hidden="true"
                    >
                        <Plus size={16} />
                    </span>
                    <span
                        class={cn(
                            'min-w-0 flex-1 truncate text-xs font-medium',
                            isRight() ? 'text-right' : 'text-left',
                        )}
                    >
                        {t('newtab.rail.add')}
                    </span>
                </button>
            </div>
        </nav>
    );
}
