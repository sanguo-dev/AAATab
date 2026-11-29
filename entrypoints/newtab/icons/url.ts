/**
 * 站点根地址（带结尾斜杠）。
 *
 * 图标是挂在站点上的，深链接（`github.com/foo/bar`）对取图标没有意义，
 * 而且更容易被重定向/404 挡回来。
 */
export function siteRoot(url: URL): string {
    return `${url.origin}/`;
}
