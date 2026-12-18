import { Show } from 'solid-js';

import { BACKGROUND_FADE_MS } from '@/lib/useResolvedBackground';
import { cn } from '@/lib/utils';
import type { ResolvedBackground } from '@/types/background';

interface BackgroundProps {
    /** 当前背景。 */
    background: ResolvedBackground;
    /** 正在淡出的上一张背景。 */
    previous?: ResolvedBackground;
    /** 图片上是否叠一层压暗遮罩（新标签页和设置页都用）。 */
    dim?: boolean;
    /** 外层容器定位 / 尺寸；默认铺满最近的定位祖先。 */
    class?: string;
}

/**
 * 共享的背景渲染层。
 *
 * 背景类型在内部切换：图片、纯色、默认渐变。切换时旧层淡出、新层淡入，
 * 两个图层各自带着自己的压暗遮罩，避免从图片换到默认背景时遮罩先消失。
 */
export default function Background(props: BackgroundProps) {
    return (
        <div
            class={cn('pointer-events-none absolute inset-0 overflow-hidden', props.class)}
            aria-hidden="true"
        >
            <Show when={props.previous} keyed>
                {(previous) => (
                    <BackgroundLayer background={previous} dim={props.dim} fade="out" />
                )}
            </Show>
            <Show when={props.background} keyed>
                {(current) => (
                    <BackgroundLayer
                        background={current}
                        dim={props.dim}
                        fade={props.previous ? 'in' : 'none'}
                    />
                )}
            </Show>
        </div>
    );
}

function BackgroundLayer(props: {
    background: ResolvedBackground;
    dim?: boolean;
    fade: 'in' | 'out' | 'none';
}) {
    return (
        <div
            class={cn(
                'absolute inset-0',
                props.fade === 'in' && 'background-fade-in',
                props.fade === 'out' && 'background-fade-out',
            )}
            style={`--background-fade-ms: ${BACKGROUND_FADE_MS}ms`}
        >
            <Show
                when={props.background.url}
                fallback={
                    <Show
                        when={props.background.color}
                        fallback={<div class="tab-surface absolute inset-0" />}
                    >
                        <div
                            class="absolute inset-0"
                            style={`background: ${props.background.color}`}
                        />
                    </Show>
                }
            >
                <div
                    class="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={`background-image: url("${props.background.url}")`}
                />
                <Show when={props.dim}>
                    <div class="absolute inset-0 bg-background/55" />
                </Show>
            </Show>
        </div>
    );
}
