import { Check, Minus, Plus, RotateCw, Undo2 } from '@lucide/solid';
import { For, Show, createEffect, createSignal } from 'solid-js';

import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    ICON_CROP_MIN,
    ICON_ROTATE_STEP,
    ICON_SCALE_MAX,
    ICON_SCALE_MIN,
    ICON_SCALE_STEP,
    type IconCrop,
    type IconTransform,
} from '@/types/dashboard';

import { IconImage } from '../cells/CellIcon';

export interface IconCropDialogProps {
    /** 正在裁的候选图标地址；`null` 表示对话框关着。 */
    url: string | null;
    /** 这张图标已经裁过的参数。 */
    value?: IconTransform;
    onCancel: () => void;
    onConfirm: (url: string, transform: IconTransform) => void;
}

/** 预览框的边长，裁剪坐标都按这个比例算。 */
const STAGE = 350;
const FULL_CROP: IconCrop = { x: 0, y: 0, size: 1 };

interface Corner {
    /** 手柄在裁剪框的哪条边：0 = 左 / 上，1 = 右 / 下。 */
    x: 0 | 1;
    y: 0 | 1;
    cursor: string;
}

const CORNERS: Corner[] = [
    { x: 0, y: 0, cursor: 'nwse-resize' },
    { x: 1, y: 0, cursor: 'nesw-resize' },
    { x: 0, y: 1, cursor: 'nesw-resize' },
    { x: 1, y: 1, cursor: 'nwse-resize' },
];

const pct = (value: number) => `${value * 100}%`;

const clampScale = (value: number) =>
    Math.min(ICON_SCALE_MAX, Math.max(ICON_SCALE_MIN, Math.round(value * 100) / 100));

const clampCrop = (crop: IconCrop): IconCrop => {
    const size = Math.min(1, Math.max(ICON_CROP_MIN, crop.size));

    return {
        x: Math.min(1 - size, Math.max(0, crop.x)),
        y: Math.min(1 - size, Math.max(0, crop.y)),
        size,
    };
};

/**
 * 图标剪裁对话框。
 *
 * 预览框是 350×350 的正方形，图片按 `cover` 铺满，旋转和缩放直接作用在图片上；
 * 上面的裁剪框可以拖四角改大小、拖框内整体移动，确定后只保留框里那一块。
 * 因为只按 90° 步进旋转，方形旋转后仍然铺满，不会露出空角。
 */
export default function IconCropDialog(props: IconCropDialogProps) {
    const [rotate, setRotate] = createSignal(0);
    const [scale, setScale] = createSignal(1);
    const [crop, setCrop] = createSignal<IconCrop>(FULL_CROP);
    /**
     * 关窗动画期间 `props.url` 已经变成 null；渲染用这个留在原地的地址，
     * 免得预览图在淡出时先闪空一下。
     */
    const [shownUrl, setShownUrl] = createSignal<string | null>(null);

    let stageRef: HTMLDivElement | undefined;

    // 每次打开都从这张图标已有的参数开始，关着的时候不做任何事。
    createEffect(
        () => props.url,
        (url) => {
            if (!url) return;

            setShownUrl(url);
            setRotate(props.value?.rotate ?? 0);
            setScale(clampScale(props.value?.scale ?? 1));
            setCrop(clampCrop(props.value?.crop ?? FULL_CROP));
        },
    );

    const spin = () => setRotate((value) => (value + ICON_ROTATE_STEP) % 360);
    const zoom = (delta: number) => setScale((value) => clampScale(value + delta));

    const reset = () => {
        setRotate(0);
        setScale(1);
        setCrop(FULL_CROP);
    };

    /** 拖四角改裁剪框大小，对角保持不动。 */
    const startResize = (event: PointerEvent, corner: Corner) => {
        const stage = stageRef;
        if (!stage) return;

        event.preventDefault();

        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const start = crop();
        const anchorX = corner.x ? start.x : start.x + start.size;
        const anchorY = corner.y ? start.y : start.y + start.size;

        const onMove = (moveEvent: PointerEvent) => {
            const px = (moveEvent.clientX - rect.left) / rect.width;
            const py = (moveEvent.clientY - rect.top) / rect.height;

            const limit = Math.min(
                corner.x ? 1 - anchorX : anchorX,
                corner.y ? 1 - anchorY : anchorY,
            );
            const size = Math.min(
                Math.max(Math.max(Math.abs(px - anchorX), Math.abs(py - anchorY)), ICON_CROP_MIN),
                limit,
            );

            setCrop({
                x: corner.x ? anchorX : anchorX - size,
                y: corner.y ? anchorY : anchorY - size,
                size,
            });
        };

        const stop = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', stop);
            window.removeEventListener('pointercancel', stop);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
    };

    /** 拖裁剪框内部：整体移动，大小不变。 */
    const startMove = (event: PointerEvent) => {
        const stage = stageRef;
        if (!stage) return;

        event.preventDefault();

        const rect = stage.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        const start = crop();
        const originX = event.clientX;
        const originY = event.clientY;

        const onMove = (moveEvent: PointerEvent) => {
            const dx = (moveEvent.clientX - originX) / rect.width;
            const dy = (moveEvent.clientY - originY) / rect.height;

            setCrop({
                x: Math.min(Math.max(start.x + dx, 0), 1 - start.size),
                y: Math.min(Math.max(start.y + dy, 0), 1 - start.size),
                size: start.size,
            });
        };

        const stop = () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', stop);
            window.removeEventListener('pointercancel', stop);
        };

        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', stop);
        window.addEventListener('pointercancel', stop);
    };

    const confirm = () => {
        const url = props.url;
        if (!url) return;

        const current = crop();

        props.onConfirm(url, {
            rotate: rotate(),
            scale: scale(),
            // 裁剪框占满整块预览时不用存，渲染时缺省就是整块。
            ...(current.size < 1 ? { crop: current } : {}),
        });
    };

    return (
        <Dialog
            open={props.url !== null}
            onOpenChange={(open) => {
                if (!open) props.onCancel();
            }}
        >
            <DialogContent class="gap-6 p-6 sm:max-w-[26rem]">
                <DialogHeader>
                    <DialogTitle>图标剪裁</DialogTitle>
                    <DialogDescription class="sr-only">
                        拖动四角调整裁剪范围，拖动框内整体移动，点确定后应用到这张图标。
                    </DialogDescription>
                </DialogHeader>

                <div
                    ref={(element) => {
                        stageRef = element;
                    }}
                    class="relative mx-auto touch-none select-none"
                    style={`width: ${STAGE}px; height: ${STAGE}px;`}
                >
                    <div class="absolute inset-0 overflow-hidden bg-foreground/5">
                        <Show when={shownUrl()}>
                            {(url) => (
                                <IconImage
                                    url={url()}
                                    size={STAGE}
                                    transform={{ rotate: rotate(), scale: scale() }}
                                />
                            )}
                        </Show>
                    </div>

                    {/* 裁剪框外的压暗 */}
                    <div
                        class="pointer-events-none absolute inset-x-0 top-0 bg-background/60"
                        style={`height: ${pct(crop().y)}`}
                    />
                    <div
                        class="pointer-events-none absolute inset-x-0 bottom-0 bg-background/60"
                        style={`height: ${pct(1 - crop().y - crop().size)}`}
                    />
                    <div
                        class="pointer-events-none absolute left-0 bg-background/60"
                        style={`top: ${pct(crop().y)}; height: ${pct(crop().size)}; width: ${pct(crop().x)}`}
                    />
                    <div
                        class="pointer-events-none absolute right-0 bg-background/60"
                        style={`top: ${pct(crop().y)}; height: ${pct(crop().size)}; width: ${pct(1 - crop().x - crop().size)}`}
                    />

                    {/* 框内拖动整体移动 */}
                    <div
                        class="absolute cursor-move touch-none"
                        style={`left: ${pct(crop().x)}; top: ${pct(crop().y)}; width: ${pct(crop().size)}; height: ${pct(crop().size)};`}
                        onPointerDown={startMove}
                    />

                    {/* 裁剪框边线 */}
                    <div
                        class="pointer-events-none absolute border-2 border-primary"
                        style={`left: ${pct(crop().x)}; top: ${pct(crop().y)}; width: ${pct(crop().size)}; height: ${pct(crop().size)};`}
                    />

                    {/* 四角手柄 */}
                    <For each={CORNERS}>
                        {(corner) => (
                            <div
                                class="absolute z-10 size-3.5 -translate-x-1/2 -translate-y-1/2 touch-none rounded-[2px] border-2 border-primary bg-background"
                                style={`left: ${pct(crop().x + corner.x * crop().size)}; top: ${pct(crop().y + corner.y * crop().size)}; cursor: ${corner.cursor};`}
                                onPointerDown={(event) => startResize(event, corner)}
                            />
                        )}
                    </For>
                </div>

                <div class="flex items-center justify-between gap-2">
                    <Button variant="outline" size="sm" onClick={spin}>
                        <RotateCw size={16} />
                        旋转
                    </Button>

                    <Button variant="ghost" size="sm" onClick={reset}>
                        <Undo2 size={16} />
                        重置
                    </Button>

                    <div class="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="缩小"
                            disabled={scale() <= ICON_SCALE_MIN}
                            onClick={() => zoom(-ICON_SCALE_STEP)}
                        >
                            <Minus size={14} />
                        </Button>
                        <span class="w-10 text-center text-xs tabular-nums text-muted-foreground">
                            {scale()}×
                        </span>
                        <Button
                            variant="outline"
                            size="icon-sm"
                            aria-label="放大"
                            disabled={scale() >= ICON_SCALE_MAX}
                            onClick={() => zoom(ICON_SCALE_STEP)}
                        >
                            <Plus size={14} />
                        </Button>
                    </div>

                    <Button size="sm" onClick={confirm}>
                        <Check size={16} />
                        确定
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
