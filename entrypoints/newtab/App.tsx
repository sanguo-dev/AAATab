import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';

import {
    ContextMenu,
    ContextMenuContent,
    ContextMenuItem,
    ContextMenuTrigger,
} from '@/components/ui/context-menu';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { SettingsProvider, useSettings } from '@/lib/settings';
import type { DashboardPage } from '@/types/dashboard';
import type { GlobalMenuCommand } from '@/types/menu';

import { DashboardProvider, useDashboard } from './dashboard/DashboardProvider';
import CellDrawer, { useCellDrawer } from './drawer';
import { GLOBAL_MENU } from './layout/globalMenu';
import NewTabShell from './layout/NewTabShell';
import PageGrid from './pages/PageGrid';
import ZenMode from './pages/ZenMode';

export default function App() {
    return (
        <SettingsProvider>
            <I18nProvider>
                <DashboardProvider>
                    <NewTabView />
                </DashboardProvider>
            </I18nProvider>
        </SettingsProvider>
    );
}

function NewTabView() {
    const { data, setActivePage, addPage, removeCell, setCells } = useDashboard();
    const { settings, ready } = useSettings();
    const { t } = useI18n();
    const [editing, setEditing] = createSignal(false);
    const [zenOpen, setZenOpen] = createSignal(false);
    const drawer = useCellDrawer();

    createEffect(
        () => t('newtab.title'),
        (title) => {
            document.title = title;
        },
    );

    /**
     * 「默认启动」只在设置读回来后应用一次：之后用户按 Esc 关掉禅模式，
     * 不应该因为 storage 回显又把他弹进去。
     */
    let zenDefaultApplied = false;
    createEffect(
        () => ready(),
        (isReady) => {
            if (zenDefaultApplied || !isReady) return;
            zenDefaultApplied = true;
            if (settings().zen.defaultOn) setZenOpen(true);
        },
    );

    /**
     * 主页空闲自动进入禅模式。
     *
     * 只有主页处在“可以停留”的状态才计时：编辑态、抽屉打开、禅模式已经开着都不算。
     * 任何指针 / 键盘 / 滚轮 / 触摸操作都会把计时重置。
     */
    createEffect(
        () => [settings().zen.idleSeconds, zenOpen(), editing(), drawer.isOpen()] as const,
        ([seconds, open, isEditing, drawerOpen]) => {
            if (seconds <= 0 || open || isEditing || drawerOpen) return;

            let timer = 0;
            const reset = () => {
                window.clearTimeout(timer);
                timer = window.setTimeout(() => {
                    // 标签页在后台时不算「主页不操作」，回到前台再重新计时。
                    if (document.visibilityState === 'visible') setZenOpen(true);
                }, seconds * 1000);
            };
            const onVisibility = () => {
                if (document.visibilityState === 'visible') reset();
            };

            const events = [
                'pointerdown',
                'pointermove',
                'keydown',
                'wheel',
                'touchstart',
            ] as const;
            for (const type of events) document.addEventListener(type, reset, { passive: true });
            document.addEventListener('visibilitychange', onVisibility);
            reset();

            return () => {
                window.clearTimeout(timer);
                for (const type of events) document.removeEventListener(type, reset);
                document.removeEventListener('visibilitychange', onVisibility);
            };
        },
    );

    /** 页列表和当前页号都是派生值，包成 memo 免得每次访问都重新 find。 */
    const pages = createMemo(() => data().pages);
    const index = createMemo(() =>
        Math.max(0, pages().findIndex((page) => page.id === data().activePageId)),
    );

    const changePage = (next: number) => {
        const target = pages()[next];
        if (!target || target.id === data().activePageId) return;
        setActivePage(target.id);
    };

    /** 页面栏的新建弹窗确认后：落一页并切过去。 */
    const addPageFromRail = (title: string, glyph?: string) => {
        const page: DashboardPage = {
            id: `page-${crypto.randomUUID()}`,
            title,
            ...(glyph ? { glyph } : {}),
            cells: [],
        };

        addPage(page);
        setActivePage(page.id);
    };

    const runCommand = (command: GlobalMenuCommand) => {
        switch (command) {
            case 'add-icon':
                drawer.openAdd();
                return;
            case 'edit-home':
                setEditing(true);
                return;
            case 'zen-mode':
                setZenOpen(true);
                return;
            // 还没实现，菜单里是灰的。
            case 'add-widget':
            case 'random-wallpaper':
            case 'download-wallpaper':
            case 'search-icon':
                return;
        }
    };

    return (
        <>
            <ContextMenu>
                <ContextMenuTrigger class="block">
                    <NewTabShell
                        pages={pages()}
                        index={index()}
                        editing={editing()}
                        onIndexChange={changePage}
                        onAddPage={addPageFromRail}
                        onExitEditing={() => setEditing(false)}
                        renderPage={(page) => (
                            <PageGrid
                                page={page()}
                                editing={editing()}
                                onReorder={(cells) => setCells(page().id, cells)}
                                onRemoveCell={(cellId) => removeCell(page().id, cellId)}
                                onEditIcon={drawer.openEdit}
                            />
                        )}
                    />
                </ContextMenuTrigger>
                <ContextMenuContent>
                    <For each={GLOBAL_MENU}>
                        {(entry) => (
                            <ContextMenuItem
                                disabled={entry.pending}
                                onSelect={() => runCommand(entry.command)}
                            >
                                {t(entry.labelKey)}
                            </ContextMenuItem>
                        )}
                    </For>
                </ContextMenuContent>
            </ContextMenu>

            <CellDrawer drawer={drawer} />

            <Show when={zenOpen()}>
                <ZenMode onExit={() => setZenOpen(false)} />
            </Show>
        </>
    );
}
