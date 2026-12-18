/**
 * 用户上传的图片库。
 *
 * 图片是二进制，塞不进 `storage.local` 的 JSON（还会被 base64 撑大三分之一），
 * 所以单独放在 IndexedDB 里；设置里只留一个 `ref`，渲染时读成 `blob:` 地址。
 * 目前新标签页背景和设置页背景各有一个槽位，以后图标上传也走这里。
 */

import type { UploadHandle } from '@/types/uploads';

const DB_NAME = 'aaatab';
const DB_VERSION = 1;
const STORE = 'uploads';

/** 单张图片的上传上限；再大就让用户自己压一下，扩展里不做图像处理。 */
export const MAX_UPLOAD_BYTES = 20 * 1024 * 1024;

const ACCEPTED_TYPES = new Set([
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/gif',
    'image/avif',
]);

interface UploadRecord {
    ref: string;
    name: string;
    type: string;
    size: number;
    at: number;
    blob: Blob;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openDb(): Promise<IDBDatabase> {
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = () => {
            const db = request.result;
            if (!db.objectStoreNames.contains(STORE)) {
                db.createObjectStore(STORE, { keyPath: 'ref' });
            }
        };
        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('打不开本地图片库'));
    });

    return dbPromise;
}

async function run<T>(
    mode: IDBTransactionMode,
    action: (store: IDBObjectStore) => IDBRequest<T>,
): Promise<T> {
    const db = await openDb();

    return new Promise<T>((resolve, reject) => {
        const tx = db.transaction(STORE, mode);
        const request = action(tx.objectStore(STORE));

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error ?? new Error('本地图片库操作失败'));
    });
}

/** 选文件失败的原因；具体文案由页面层翻译。 */
export type UploadProblem = 'empty' | 'tooLarge' | 'unsupportedType';

/** 选文件之后先跑这个，返回错误码；没问题返回 `undefined`。 */
export function validateUpload(file: File): UploadProblem | undefined {
    if (file.size === 0) return 'empty';
    if (file.size > MAX_UPLOAD_BYTES) return 'tooLarge';
    // 有的系统给不出 MIME，交给后面的图片解码去判断。
    if (file.type && !ACCEPTED_TYPES.has(file.type)) {
        return 'unsupportedType';
    }
    return undefined;
}

/** 存一张图片，返回库里的 `ref`（写进设置的就是它）。 */
export async function saveUpload(file: File): Promise<string> {
    const problem = validateUpload(file);
    if (problem) throw new Error(`invalid upload: ${problem}`);

    const ref = `upload-${crypto.randomUUID()}`;
    const record: UploadRecord = {
        ref,
        name: file.name,
        type: file.type,
        size: file.size,
        at: Date.now(),
        blob: file,
    };

    await run('readwrite', (store) => store.put(record));
    return ref;
}

/** 把一段二进制包成 `blob:` 地址；用完必须调 `dispose` 释放，否则会一直占着内存。 */
export function createBlobUrl(blob: Blob): UploadHandle {
    const url = URL.createObjectURL(blob);
    return { url, dispose: () => URL.revokeObjectURL(url) };
}

/** 读一张图片，返回可以直接塞进 CSS / `<img>` 的地址。 */
export async function readUpload(ref: string): Promise<UploadHandle | undefined> {
    const record = await run<UploadRecord | undefined>('readonly', (store) => store.get(ref));
    if (!record?.blob) return undefined;

    return createBlobUrl(record.blob);
}

/** 只留下 `keep` 里的图片；两个背景槽位换新图时，把不再被引用的旧图清掉。 */
export async function pruneUploads(keep: readonly string[]): Promise<void> {
    const keys = await run<IDBValidKey[]>('readonly', (store) => store.getAllKeys());
    const kept = new Set(keep);
    const stale = keys.filter((key): key is string => typeof key === 'string' && !kept.has(key));
    if (stale.length === 0) return;

    // 一个事务里删完：每个 ref 各开一个事务，图片多的时候会明显变慢。
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
        const tx = db.transaction(STORE, 'readwrite');
        const store = tx.objectStore(STORE);
        for (const key of stale) store.delete(key);

        tx.oncomplete = () => resolve();
        tx.onerror = () => reject(tx.error ?? new Error('本地图片库操作失败'));
    });
}
