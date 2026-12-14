import { Settings } from '@lucide/solid';
import type { JSX } from '@solidjs/web';
import { For, Show, createEffect, createSignal, onSettled, type Accessor } from 'solid-js';
import { browser } from 'wxt/browser';

import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselViewport } from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import { resolveBackground } from '@/lib/background';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useSettings } from '@/lib/SettingsProvider';
import { cn } from '@/lib/utils';
import type { ResolvedBackground } from '@/types/background';
import type { DashboardPage } from '@/types/dashboard';
import type { SettingsIconCorner } from '@/types/settings';

import PageRail from './PageRail';

/** 翻页后多久内不再接受新的滚轮翻页（毫秒）。 */
const WHEEL_LOCK_MS = 480;

/** 设置图标四个可选角的定位。 */
const CORNER_POSITION: Record<SettingsIconCorner, string> = {
    'top-left': 'left-4 top-4',
    'top-right': 'right-4 top-4',
    'bottom-left': 'bottom-4 left-4',
    'bottom-right': 'bottom-4 right-4',
};

interface NewTabShellProps {
    pages: readonly DashboardPage[];
    index: number;
    editing: boolean;
    onIndexChange: (index: number) => void;
    /** 页面栏的「添加主页」：标题和可选的图标 id。 */
    onAddPage: (title: string, glyph?: string) => void;
    /** 编辑状态下点到 cell 以外的地方时调用（退出编辑）。 */
    onExitEditing: () => void;
    /** 每一页的渲染函数。Carousel 需要所有 slide 同时挂载。 */
    renderPage: (page: Accessor<DashboardPage>, index: Accessor<number>) => JSX.Element;
}

export default function NewTabShell(props: NewTabShellProps) {
    const { settings } = useSettings();
    const { t } = useI18n();
    let wheelLocked = false;

    let lastIndex = props.index;
    /** 每一页自己的滚动容器，按 page id 记，页序变化时不会串。 */
    const scrollers = new Map<string, HTMLDivElement>();

    /**
     * 背景解析是异步的（必应要联网、上传图要读 IndexedDB），用一个代号丢掉过期结果，
     * 换背景时顺便释放上一个是 `blob:` 的地址。
     */
    const [background, setBackground] = createSignal<ResolvedBackground>();
    let backgroundGeneration = 0;
    let disposeBackground: (() => void) | undefined;

    const refreshBackground = () => {
        const id = ++backgroundGeneration;

        void resolveBackground(settings().background)
            .then((next) => {
                if (id !== backgroundGeneration) {
                    next.dispose?.();
                    return;
                }
                disposeBackground?.();
                disposeBackground = next.dispose;
                setBackground(next);
            })
            .catch(() => {
                if (id === backgroundGeneration) setBackground(undefined);
            });
    };

    createEffect(
        () => settings().background,
        () => refreshBackground(),
    );

    /** 有图片或纯色时就不再画默认的渐变底；两者都没有才是"默认背景"。 */
    const hasImage = () => !!background()?.url;
    const solidColor = () => background()?.color;

    onSettled(() => () => {
        disposeBackground?.();
    });

    createEffect(
        () => props.index,
        () => {
            const index = props.index;
            if (index === lastIndex) return;

            lastIndex = index;
            // 进入新的一页时回到顶部：和以前每次翻页都从页首开始一致。
            const scroller = scrollers.get(props.pages[index]?.id ?? '');
            if (scroller) scroller.scrollTop = 0;
        },
    );

    const goTo = (next: number) => {
        if (next === props.index || next < 0 || next >= props.pages.length) return;
        wheelLocked = true;
        props.onIndexChange(next);
        window.setTimeout(() => {
            wheelLocked = false;
        }, WHEEL_LOCK_MS);
    };

    /**
     * 页面内容自己滚；滚到顶 / 底之后再翻页。
     *
     * Carousel 的原生滚动链会让"滚到边界"变成"再滚一点才吸附"，手感不确定，
     * 所以这里照旧在边界处拦下滚轮、直接驱动受控的 `page`，翻页动画交给 Carousel。
     */
    const handleWheel = (event: WheelEvent) => {
        if (Math.abs(event.deltaY) < 16) return;

        const scroller = event.currentTarget as HTMLElement | null;
        if (!scroller) return;

        const atTop = scroller.scrollTop <= 0;
        const atBottom = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
        const forward = event.deltaY > 0 && atBottom;
        const backward = event.deltaY < 0 && atTop;
        if (!forward && !backward) return;

        // 边界处的滚轮一律吞掉：不这么做的话，翻页锁定期间事件会继续传给
        // 外层 Carousel 的原生滚动，绕开上面的锁。
        event.preventDefault();
        if (wheelLocked) return;
        goTo(props.index + (forward ? 1 : -1));
    };

    const openSettings = () => {
        void browser.tabs.create({ url: browser.runtime.getURL('/options.html') });
    };

    return (
        <main
            class="relative flex h-screen flex-col overflow-hidden bg-background text-foreground"
            onClick={() => {
                if (props.editing) props.onExitEditing();
            }}
        >
            <Show when={hasImage()}>
                <div
                    class="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={`background-image: url("${background()!.url}")`}
                    aria-hidden="true"
                />
                <div class="pointer-events-none absolute inset-0 bg-background/55" aria-hidden="true" />
            </Show>

            <Show when={solidColor()}>
                <div
                    class="pointer-events-none absolute inset-0"
                    style={`background: ${solidColor()}`}
                    aria-hidden="true"
                />
            </Show>

            <Show when={!hasImage() && !solidColor()}>
                <div class="tab-surface pointer-events-none absolute inset-0" aria-hidden="true" />
            </Show>

            {/*
             * 搜索框固定在这一条里、垂直居中：条的高度就是「顶部距离」，
             * 格子区域从条的下沿开始。调小顶部距离时这条跟着变矮，搜索框
             * 自然往上走，和格子区域之间始终留有空间。
             */}
            <div
                class="pointer-events-none fixed inset-x-0 top-0 z-40 flex items-center justify-center px-25"
                style={`height: ${settings().layout.paddingTop}px;`}
            >
                <Input
                    class="pointer-events-auto h-10 w-full max-w-xl bg-card/60 focus-visible:ring-1"
                    placeholder={t('newtab.search')}
                    aria-label={t('newtab.search')}
                />
            </div>

            <div class={cn('absolute z-40', CORNER_POSITION[settings().settingsIconCorner])}>
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-11 rounded-full border border-border bg-card/40 opacity-60 backdrop-blur-sm hover:opacity-100 focus-visible:opacity-100"
                    title={t('newtab.settingsTitle')}
                    aria-label={t('newtab.openSettingsAria')}
                    onClick={openSettings}
                >
                    <Settings size={20} />
                </Button>
            </div>

            <PageRail
                pages={props.pages}
                index={props.index}
                onSelect={(next) => props.onIndexChange(next)}
                onCreate={(title, glyph) => props.onAddPage(title, glyph)}
            />

            <Carousel
                aria-label={t('newtab.home')}
                orientation="vertical"
                page={props.index + 1}
                defaultPage={props.index + 1}
                onPageChange={(next) => {
                    if (next - 1 !== props.index) props.onIndexChange(next - 1);
                }}
                class="relative z-10 min-h-0 flex-1"
            >
                <CarouselViewport class="h-full no-scrollbar">
                    <CarouselContent class="h-full">
                        <For each={props.pages} keyed={(page) => page.id}>
                            {(page, index) => (
                                <CarouselItem aria-label={page().title} class="h-full">
                                    <div
                                        ref={(element) => {
                                            const id = page().id;
                                            if (element) scrollers.set(id, element);
                                            else scrollers.delete(id);
                                        }}
                                        class="h-full overflow-y-auto overscroll-contain pb-24 no-scrollbar"
                                        onWheel={handleWheel}
                                    >
                                        <div class="min-h-full">{props.renderPage(page, index)}</div>
                                    </div>
                                </CarouselItem>
                            )}
                        </For>
                    </CarouselContent>
                </CarouselViewport>
            </Carousel>

        </main>
    );
}
