/** 从 catch 到的值里取一句能给人看的文案；拿不到就返回 `undefined`，由调用方补兜底文案。 */
export function errorMessage(cause: unknown): string | undefined {
    return cause instanceof Error && cause.message ? cause.message : undefined;
}
