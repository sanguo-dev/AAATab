import { browser } from 'wxt/browser';

/**
 * 扩展页面都固定新开一个标签页打开：`browser.runtime.openOptionsPage()` 在各
 * 浏览器上的行为不一致（有的会复用已有标签页），新标签页更可预期。
 */
export const openOptionsPage = () =>
    browser.tabs.create({ url: browser.runtime.getURL('/options.html') });

export const openNewTabPage = () =>
    browser.tabs.create({ url: browser.runtime.getURL('/newtab.html') });
