import { Settings } from '@lucide/solid';
import type { JSX } from '@solidjs/web';
import { animate } from 'animejs';
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { resolveBackground } from '@/lib/background';
import { openOptionsPage } from '@/lib/pages';
import { useSettings } from '@/lib/use-settings';
import type { ResolvedBackground } from '@/types/background';

/** 页码指示器两次“亮起”之间至少隔多久（毫秒）。 */
const DOT_FLASH_INTERVAL = 200;

interface ShellPage {
    id: string;
    title: string;
}

interface NewTabShellProps {
    pages: readonly ShellPage[];
    index: number;
    direction: number;
    editing: boolean;
    onIndexChange: (index: number) => void;
    /** 编辑状态下点到 cell 以外的地方时调用（退出编辑）。 */
    onExitEditing: () => void;
    children: JSX.Element;
}

export default function NewTabShell(props: NewTabShellProps) {
    const { settings } = useSettings();
    let scrollRef: HTMLDivElement | undefined;
    let contentRef: HTMLDivElement | undefined;
    let wheelLocked = false;
    let dotsTimer: number | undefined;
    /** 页码指示器的最后一次“亮起”时间；滚轮事件一秒上百次，不必每个都重置计时器。 */
    let dotsFlashedAt = 0;

    const [dotsVisible, setDotsVisible] = createSignal(false);
    let lastIndex = props.index;
    let entered = false;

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

    onSettled(() => () => disposeBackground?.());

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
            const first = !entered;
            if (!first && index === lastIndex) return;

            lastIndex = index;
            entered = true;

            if (!first && scrollRef) scrollRef.scrollTop = 0;
            if (contentRef) {
                animate(contentRef, {
                    opacity: [0, 1],
                    x: [props.direction * 32, 0],
                    duration: 420,
                    ease: 'outCubic',
                });
            }
            if (!first) flashDots();
        },
    );

    onSettled(() => {
        const element = scrollRef;
        if (!element) {
            return () => window.clearTimeout(dotsTimer);
        }

        const goTo = (next: number) => {
            if (next === props.index || next < 0 || next >= props.pages.length) return;
            wheelLocked = true;
            props.onIndexChange(next);
            window.setTimeout(() => {
                wheelLocked = false;
            }, 480);
        };

        const onWheel = (event: WheelEvent) => {
            if (Math.abs(event.deltaY) < 16) return;
            flashDots();
            // 编辑状态下也能翻页：每一页都保持"cell 可删除"的编辑态。
            if (wheelLocked) return;

            // 先让页面自己滚；滚到边界后再翻页。
            const atTop = element.scrollTop <= 0;
            const atBottom = element.scrollTop + element.clientHeight >= element.scrollHeight - 2;

            if (event.deltaY > 0 && atBottom) {
                event.preventDefault();
                goTo(props.index + 1);
            } else if (event.deltaY < 0 && atTop) {
                event.preventDefault();
                goTo(props.index - 1);
            }
        };

        element.addEventListener('wheel', onWheel, { passive: false });
        return () => {
            element.removeEventListener('wheel', onWheel);
            window.clearTimeout(dotsTimer);
        };
    });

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
                    placeholder="搜索"
                    aria-label="搜索"
                />
            </div>

            <div class="absolute right-4 top-4 z-40">
                <Button
                    variant="ghost"
                    size="icon"
                    class="size-11 rounded-full border border-border bg-card/40 backdrop-blur-sm"
                    title="设置"
                    aria-label="打开设置"
                    onClick={openSettings}
                >
                    <Settings size={20} />
                </Button>
            </div>

            <div
                ref={(element) => {
                    scrollRef = element;
                }}
                class="relative z-10 min-h-0 flex-1 overflow-y-auto overscroll-contain pb-24 no-scrollbar"
            >
                <div
                    ref={(element) => {
                        contentRef = element;
                    }}
                    class="min-h-full"
                >
                    {props.children}
                </div>
            </div>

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
