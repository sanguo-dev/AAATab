import { createEffect, createSignal, onSettled, type Accessor } from 'solid-js';

import type { BackgroundSource, ResolvedBackground } from '@/types/background';

import { resolveBackground } from './background';

/** 背景淡入淡出的时长（毫秒）；组件动画和旧 `blob:` 地址的释放都按它走。 */
export const BACKGROUND_FADE_MS = 500;

export interface ResolvedBackgroundState {
    /** 当前显示的背景；解析前是内置默认背景（空对象）。 */
    background: Accessor<ResolvedBackground>;
    /** 正在淡出的上一张背景；没有过渡时为 `undefined`。 */
    previous: Accessor<ResolvedBackground | undefined>;
    /** 最近一次解析是否已经结束（成功或失败）。 */
    settled: Accessor<boolean>;
    /** 来源没变时强制重新解析；天气等动态来源以后会用到。 */
    refresh: () => void;
}

/**
 * 把一个背景来源解析成可渲染的颜色 / 图片地址。
 *
 * 抽出来是为了让新标签页和设置页共用：新标签页用整页背景，设置页用
 * `optionsBackground` 当整页背景，背景设置卡片用它做预览。替换背景时把
 * 上一张放进 `previous` 给组件做淡出，等过渡结束再释放它的 `blob:` 地址。
 */
export function useResolvedBackground(
    source: () => BackgroundSource,
    cacheName?: string,
): ResolvedBackgroundState {
    const [background, setBackground] = createSignal<ResolvedBackground>({});
    const [previous, setPrevious] = createSignal<ResolvedBackground>();
    const [settled, setSettled] = createSignal(false);

    let generation = 0;
    let lastKey: string | undefined;
    let currentDispose: (() => void) | undefined;
    let previousDispose: (() => void) | undefined;
    let fadeTimer = 0;

    const clearPrevious = () => {
        if (fadeTimer) {
            window.clearTimeout(fadeTimer);
            fadeTimer = 0;
        }
        previousDispose?.();
        previousDispose = undefined;
        setPrevious(undefined);
    };

    const refresh = () => {
        const id = ++generation;
        setSettled(false);

        void resolveBackground(source(), cacheName)
            .then((next) => {
                if (id !== generation) {
                    next.dispose?.();
                    return;
                }

                // 旧背景交给组件淡出，它的 blob: 地址要留到过渡结束再释放。
                clearPrevious();
                previousDispose = currentDispose;
                setPrevious(background());
                fadeTimer = window.setTimeout(() => {
                    fadeTimer = 0;
                    previousDispose?.();
                    previousDispose = undefined;
                    setPrevious(undefined);
                }, BACKGROUND_FADE_MS);

                currentDispose = next.dispose;
                setBackground(next);
                setSettled(true);
            })
            .catch(() => {
                if (id === generation) setSettled(true);
            });
    };

    createEffect(
        () => source(),
        (value) => {
            const key = JSON.stringify(value);
            if (key === lastKey) return;
            lastKey = key;
            refresh();
        },
    );

    onSettled(() => () => {
        // 卸载后迟到的结果由 generation 挡掉，并就地释放它自己的地址。
        generation++;
        if (fadeTimer) window.clearTimeout(fadeTimer);
        previousDispose?.();
        currentDispose?.();
    });

    return { background, previous, settled, refresh };
}
