/** `blob:` 地址，用完调 `dispose` 释放。 */
export interface UploadHandle {
    url: string;
    dispose: () => void;
}
