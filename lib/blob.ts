import type { UploadHandle } from '@/types/uploads';

/** 把一段二进制包成 `blob:` 地址；用完必须调 `dispose` 释放，否则会一直占着内存。 */
export function createBlobUrl(blob: Blob): UploadHandle {
    const url = URL.createObjectURL(blob);
    return { url, dispose: () => URL.revokeObjectURL(url) };
}
