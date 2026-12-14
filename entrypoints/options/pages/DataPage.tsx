import { Database, Download, Upload } from '@lucide/solid';
import { Show, createSignal } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    BackupError,
    exportDashboard,
    parseBackup,
    writeBackup,
    type BackupErrorCode,
} from '../utils/backup';
import { errorMessage } from '@/lib/utils';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import type { ParsedBackup } from '@/types/backup';

const BACKUP_ERROR_KEYS: Record<BackupErrorCode, MessageKey> = {
    'invalid-json': 'options.data.invalidJson',
    'missing-dashboard': 'options.data.missingDashboard',
};

/** 备份里的导出时间未必合法，别让 `toLocaleString` 吐出 Invalid Date。 */
function exportedLabel(iso: string, locale: string): string | undefined {
    const at = new Date(iso);
    return Number.isNaN(at.getTime()) ? undefined : at.toLocaleString(locale);
}

export default function DataPage() {
    const { t, locale } = useI18n();
    const [status, setStatus] = createSignal('');
    const [error, setError] = createSignal('');
    /** 选好文件、解析通过、等用户确认的那一份；`null` 表示对话框关着。 */
    const [parsed, setParsed] = createSignal<ParsedBackup | null>(null);
    const [busy, setBusy] = createSignal(false);

    let fileInput: HTMLInputElement | undefined;

    const reset = () => {
        setStatus('');
        setError('');
    };

    /** 失败提示统一成「做什么失败：原因」。 */
    const fail = (whatKey: MessageKey, cause: unknown) => {
        const detail =
            cause instanceof BackupError
                ? t(BACKUP_ERROR_KEYS[cause.code])
                : errorMessage(cause);
        const what = t(whatKey);
        setError(detail ? t('options.data.errorDetail', what, detail) : what);
    };

    const onExport = async () => {
        reset();
        try {
            const summary = await exportDashboard();
            setStatus(t('options.data.exported', summary.pages, summary.cells));
        } catch (cause) {
            fail('options.data.exportFailed', cause);
        }
    };

    const onPick = () => {
        reset();
        fileInput?.click();
    };

    const onFileChange = async (event: Event) => {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        // 清空 value：改完同一个文件再选一次，也要能触发 change。
        input.value = '';
        if (!file) return;

        reset();
        try {
            setParsed(parseBackup(await file.text()));
        } catch (cause) {
            fail('options.data.importFailed', cause);
        }
    };

    const confirmImport = async () => {
        const target = parsed();
        if (!target) return;

        setParsed(null);
        setBusy(true);
        try {
            await writeBackup(target.data, target.settings);
            setStatus(
                t(
                    'options.data.imported',
                    target.summary.pages,
                    target.summary.cells,
                    !!target.settings,
                ),
            );
        } catch (cause) {
            fail('options.data.importFailed', cause);
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Database size={16} class="text-primary" />
                        {t('options.data.cardTitle')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-4">
                    <p class="text-xs leading-relaxed text-muted-foreground">
                        {t('options.data.intro')}
                    </p>

                    <div class="flex flex-wrap gap-2">
                        <Button size="sm" onClick={onExport} disabled={busy()}>
                            <Download size={16} />
                            {t('options.data.export')}
                        </Button>
                        <Button variant="outline" size="sm" onClick={onPick} disabled={busy()}>
                            <Upload size={16} />
                            {t('options.data.import')}
                        </Button>
                    </div>

                    {/* 隐藏的文件选择器，由「导入备份」按钮代点。 */}
                    <input
                        ref={(element) => {
                            fileInput = element;
                        }}
                        type="file"
                        accept="application/json,.json"
                        class="hidden"
                        aria-hidden="true"
                        tabindex={-1}
                        onChange={onFileChange}
                    />

                    <p class="text-[11px] leading-relaxed text-muted-foreground/80">
                        {t('options.data.includes')}
                    </p>

                    <Show when={status()}>
                        <p class="text-xs text-muted-foreground" role="status">
                            {status()}
                        </p>
                    </Show>
                    <Show when={error()}>
                        <p class="text-xs text-destructive" role="alert">
                            {error()}
                        </p>
                    </Show>
                </CardContent>
            </Card>

            <Dialog
                open={parsed() !== null}
                onOpenChange={(open) => {
                    if (!open) setParsed(null);
                }}
            >
                <DialogContent closeLabel={t('common.close')}>
                    <DialogHeader>
                        <DialogTitle>{t('options.data.dialogTitle')}</DialogTitle>
                        <DialogDescription>
                            {t('options.data.dialogDescription')}
                        </DialogDescription>
                    </DialogHeader>

                    <Show when={parsed()}>
                        {(target) => {
                            const exportedAt = () => {
                                const iso = target().exportedAt;
                                return iso ? exportedLabel(iso, locale()) : undefined;
                            };

                            return (
                                <p class="text-xs leading-relaxed text-muted-foreground">
                                    {t(
                                        'options.data.dialogSummary',
                                        target().summary.pages,
                                        target().summary.cells,
                                        !!target().settings,
                                        exportedAt(),
                                    )}
                                </p>
                            );
                        }}
                    </Show>

                    <DialogFooter>
                        <Button variant="outline" size="sm" onClick={() => setParsed(null)}>
                            {t('common.cancel')}
                        </Button>
                        <Button variant="destructive" size="sm" onClick={confirmImport}>
                            {t('options.data.overwriteImport')}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}
