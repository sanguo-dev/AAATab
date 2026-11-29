/** 有 scheme 就按原样解析，否则补 `https://`（用户可能只写了 github.com）。 */
const SCHEME_RE = /^[a-z][a-z0-9+.-]*:/i;

/**
 * 宽松地解析用户输入的网址：非 http(s) 一律拒绝。
 *
 * 设置页的背景地址、抽屉里的图标地址都走这里，保证网络请求/`<img src>` 只拿到
 * 可以用的地址（`javascript:` / `data:` 之类在这里就被挡掉）。
 */
export function parseWebUrl(raw: string): URL | null {
    const trimmed = raw.trim();
    if (!trimmed) return null;

    try {
        const url = new URL(SCHEME_RE.test(trimmed) ? trimmed : `https://${trimmed}`);
        return url.protocol === 'http:' || url.protocol === 'https:' ? url : null;
    } catch {
        return null;
    }
}
