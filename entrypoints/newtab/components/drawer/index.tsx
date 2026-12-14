import { LayoutGrid } from '@lucide/solid';
import { Show } from 'solid-js';

import {
    Drawer,
    DrawerContent,
    DrawerHeader,
    DrawerTitle,
} from '@/components/ui/drawer';
import { useI18n } from '@/lib/i18n/I18nProvider';

import AddCellDrawer from './AddCellDrawer';
import CustomIconPage from './CustomIconPage';
import type { CellDrawerController } from './useCellDrawer';

/**
 * 新标签页的抽屉：把「添加图标」和「自定义 / 编辑图标」组合在一个组件里。
 * 状态、添加 / 编辑、换页和 cell 被删时的收尾都在 `useCellDrawer`。
 */
export default function CellDrawer(props: { drawer: CellDrawerController }) {
    const { t } = useI18n();
    const drawer = props.drawer;

    return (
        <Drawer
            side="right"
            open={drawer.isOpen()}
            onOpenChange={(open) => {
                if (!open) drawer.close();
            }}
        >
            <DrawerContent class="h-dvh max-h-dvh w-96 bg-background">
                <DrawerHeader class={drawer.mode() === 'add' ? 'pb-2' : 'sr-only'}>
                    <DrawerTitle class="flex items-center gap-2">
                        {/* 28px 的占位和二级页面的返回键同宽，两个页面的标题才能对齐。 */}
                        <span class="grid size-7 place-items-center">
                            <LayoutGrid size={16} class="text-muted-foreground" />
                        </span>
                        <span>
                            {drawer.mode() === 'edit'
                                ? t('newtab.drawer.editTitle')
                                : t('newtab.drawer.addTitle')}
                        </span>
                    </DrawerTitle>
                </DrawerHeader>

                <Show when={drawer.mode() === 'add'}>
                    <AddCellDrawer onAddLink={drawer.addLink} onCustom={drawer.openCustom} />
                </Show>

                <Show when={drawer.mode() === 'custom'}>
                    <CustomIconPage
                        mode="add"
                        onBack={drawer.backToCatalog}
                        onSubmit={drawer.addCustom}
                    />
                </Show>

                <Show when={drawer.mode() === 'edit'}>
                    <Show
                        when={drawer.cell()}
                        fallback={
                            <div class="min-h-0 flex-1 p-4 text-sm text-muted-foreground">
                                {t('newtab.drawer.missingCell')}
                            </div>
                        }
                    >
                        {(cell) => (
                            <CustomIconPage
                                mode="edit"
                                cell={cell()}
                                onBack={drawer.backToCatalog}
                                onSubmit={drawer.saveEdit}
                            />
                        )}
                    </Show>
                </Show>
            </DrawerContent>
        </Drawer>
    );
}
