import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { ICON_CROP_MIN, ICON_SCALE_MAX, ICON_SCALE_MIN, type IconCrop } from '@/types/dashboard';

/** 合并 Tailwind 类名：后写的覆盖先写的。 */
export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

/** 归一化 / 校验数据时反复要问的「这是个纯对象吗」。 */
export const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

/** 从 catch 到的值里取一句能给人看的文案；拿不到就返回 `undefined`，由调用方补兜底文案。 */
export function errorMessage(cause: unknown): string | undefined {
    return cause instanceof Error && cause.message ? cause.message : undefined;
}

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
