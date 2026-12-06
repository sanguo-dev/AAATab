import { Settings } from '@lucide/solid';
import type { JSX } from '@solidjs/web';
import { For, Show, createEffect, createSignal, onSettled, type Accessor } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Carousel, CarouselContent, CarouselItem, CarouselViewport } from '@/components/ui/carousel';
import { Input } from '@/components/ui/input';
import { resolveBackground } from '@/lib/background';
import { useI18n } from '@/lib/i18n';
import { openOptionsPage } from '@/lib/pages';
import { useSettings } from '@/lib/use-settings';
import type { ResolvedBackground } from '@/types/background';
import type { DashboardPage } from '@/types/dashboard';

/** 页码指示器两次“亮起”之间至少隔多久（毫秒）。 */
const DOT_FLASH_INTERVAL = 200;
/** 翻页后多久内不再接受新的滚轮翻页（毫秒）。 */
const WHEEL_LOCK_MS = 480;

interface NewTabShellProps {
    pages: readonly DashboardPage[];
    index: number;
    editing: boolean;
    onIndexChange: (index: number) => void;
    /** 编辑状态下点到 cell 以外的地方时调用（退出编辑）。 */
    onExitEditing: () => void;
    /** 每一页的渲染函数。Carousel 需要所有 slide 同时挂载。 */
    renderPage: (page: Accessor<DashboardPage>, index: Accessor<number>) => JSX.Element;
}

export default function NewTabShell(props: NewTabShellProps) {
    const { settings } = useSettings();
    const { t } = useI18n();
    let wheelLocked = false;
    let dotsTimer: number | undefined;
    /** 页码指示器的最后一次“亮起”时间；滚轮事件一秒上百次，不必每个都重置计时器。 */
    let dotsFlashedAt = 0;

    const [dotsVisible, setDotsVisible] = createSignal(false);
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
        window.clearTimeout(dotsTimer);
    });

    const flashDots = () => {
        const now = performance.now();
        // 200ms 内重复的滚轮事件只算一次：指示器本来就要亮 1.4 秒，
        // 每个事件都 clearTimeout + setTimeout 纯属给主线程添活。
        if (now - dotsFlashedAt < DOT_FLASH_INTERVAL) return;
        dotsFlashedAt = now;

        setDotsVisible(true);
        window.clearTimeout(dotsTimer);
        dotsTimer = window.setTimeout(() => setDotsVisible(false), 1400);
    };

    createEffect(
        () => props.index,
        () => {
            const index = props.index;
            if (index === lastIndex) return;

            lastIndex = index;
            // 进入新的一页时回到顶部：和以前每次翻页都从页首开始一致。
            const scroller = scrollers.get(props.pages[index]?.id ?? '');
            if (scroller) scroller.scrollTop = 0;
            flashDots();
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
        flashDots();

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
        void openOptionsPage();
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
                {/* 图片上压一层暗色，保证 cell 文字和搜索框的可读性。 */}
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

            <div class="absolute right-4 top-4 z-40">
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-11 rounded-full border border-border bg-card/40 backdrop-blur-sm"
                    title={t('newtab.settingsTitle')}
                    aria-label={t('newtab.openSettingsAria')}
                    onClick={openSettings}
                >
                    <Settings size={20} />
                </Button>
            </div>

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

            <Show when={settings().showPageDots && dotsVisible()}>
                <div class="absolute inset-x-0 bottom-4 z-30 flex justify-center">
                    <div class="flex items-center gap-2 rounded-full px-3 py-2">
                        <For each={props.pages}>
                            {(page, index) => (
                                <button
                                    class={`h-2 rounded-full transition-all duration-300 ${
                                        index() === props.index
                                            ? 'w-7 bg-primary'
                                            : 'w-2 bg-foreground/25 hover:bg-foreground/40'
                                    }`}
                                    type="button"
                                    aria-label={page.title}
                                    aria-current={index() === props.index ? 'page' : undefined}
                                    onClick={() => props.onIndexChange(index())}
                                />
                            )}
                        </For>
                    </div>
                </div>
            </Show>
        </main>
    );
}
