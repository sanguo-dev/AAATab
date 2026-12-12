import { ICON_CROP_MIN, ICON_SCALE_MAX, ICON_SCALE_MIN, type IconCrop } from '@/types/dashboard';

/**
 * 图标剪裁参数的夹取规则只有这一份：存储归一化（`normalize.ts`）和剪裁对话框
 * 都用它，免得两边各写一遍、边界慢慢对不上。
 */
export function clampIconScale(value: number): number {
    return Math.min(ICON_SCALE_MAX, Math.max(ICON_SCALE_MIN, Math.round(value * 100) / 100));
}

/** 裁剪框是正方形且不能出框：0 ≤ x / y，x + size ≤ 1。 */
export function clampIconCrop(crop: IconCrop): IconCrop {
    const size = Math.min(1, Math.max(ICON_CROP_MIN, crop.size));

    return {
        x: Math.min(1 - size, Math.max(0, crop.x)),
        y: Math.min(1 - size, Math.max(0, crop.y)),
        size,
    };
}
