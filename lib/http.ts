/**
 * 带超时的 `fetch`：到点就 abort，其余参数原样透传。
 *
 * 超时只覆盖到响应头返回为止（和 `fetch` 自己的信号语义一致），
 * 读 body 的长短由调用方决定。
 */
export async function fetchWithTimeout(
    url: string,
    timeout: number,
    init?: RequestInit,
): Promise<Response> {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);

    try {
        return await fetch(url, { ...init, signal: controller.signal });
    } finally {
        clearTimeout(timer);
    }
}
