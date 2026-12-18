import { Image as ImageIcon, Link2, Upload } from '@lucide/solid';
import { For, Show, createEffect, createMemo, createSignal } from 'solid-js';

import Background from '@/components/layout/Background';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { NEWTAB_BACKGROUND_CACHE, OPTIONS_BACKGROUND_CACHE } from '@/lib/background';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { parseWebUrl } from '@/lib/net';
import { BACKGROUND_COLORS } from '@/lib/palette';
import { useSettings } from '@/lib/SettingsProvider';
import {
    MAX_UPLOAD_BYTES,
    pruneUploads,
    saveUpload,
    validateUpload,
    type UploadProblem,
} from '@/lib/uploads';
import { useResolvedBackground } from '@/lib/useResolvedBackground';
import { cn } from '@/lib/utils';
import type { BackgroundSource, ResolvedBackground } from '@/types/background';
import type { Settings } from '@/types/settings';

type SourceKind = BackgroundSource['kind'];
type BackgroundField = 'background' | 'optionsBackground';

/** 预设色 = 主题里的深色 + 图标页那组强调色。 */
const PALETTE = BACKGROUND_COLORS;

const TABS: { value: SourceKind; labelKey: MessageKey }[] = [
    { value: 'default', labelKey: 'options.background.tabs.default' },
    { value: 'solid', labelKey: 'options.background.tabs.solid' },
    { value: 'bing', labelKey: 'options.background.tabs.bing' },
    { value: 'url', labelKey: 'options.background.tabs.url' },
    { value: 'upload', labelKey: 'options.background.tabs.upload' },
];

/** 两个背景槽位共用图片库：清理时两边的上传图都要留下。 */
function referencedUploads(settings: Settings): string[] {
    const refs: string[] = [];
    for (const source of [settings.background, settings.optionsBackground]) {
        if (source.kind === 'upload') refs.push(source.ref);
    }
    return refs;
}

interface BackgroundSettingCardProps {
    field: BackgroundField;
    titleKey: MessageKey;
}

/** 一个背景槽位的设置卡片；新标签页和设置页各用一份。 */
export default function BackgroundSettingCard(props: BackgroundSettingCardProps) {
    const { settings, update } = useSettings();
    const { t } = useI18n();
    const maxMb = MAX_UPLOAD_BYTES / 1024 / 1024;

    const source = () => settings()[props.field];
    const { background, previous, settled } = useResolvedBackground(
        source,
        props.field === 'background' ? NEWTAB_BACKGROUND_CACHE : OPTIONS_BACKGROUND_CACHE,
    );

    const initial = source();
    const [tab, setTab] = createSignal<SourceKind>(initial.kind);
    const [urlDraft, setUrlDraft] = createSignal(initial.kind === 'url' ? initial.url : '');
    const [status, setStatus] = createSignal('');
    const [error, setError] = createSignal('');
    const [busy, setBusy] = createSignal(false);

    let fileInput: HTMLInputElement | undefined;

    // 另一张卡片改设置时也会换一个新的 settings 对象；用 memo 把值稳定下来，
    // 避免把用户还没应用的页签 / 地址草稿重置掉。
    const appliedKind = createMemo(() => source().kind);
    createEffect(appliedKind, (kind) => {
        setTab(kind);
    });

    const appliedUrl = createMemo(() => {
        const current = source();
        return current.kind === 'url' ? current.url : undefined;
    });
    createEffect(appliedUrl, (url) => {
        if (url !== undefined) setUrlDraft(url);
    });

    const apply = (next: BackgroundSource) => {
        setError('');
        setStatus('');
        update({ [props.field]: next } as Partial<Settings>);
        setTab(next.kind);
    };

    const selectTab = (kind: SourceKind) => {
        setTab(kind);
        setStatus('');
        setError('');

        if (kind === 'default') update({ [props.field]: { kind: 'default' } } as Partial<Settings>);
        if (kind === 'bing') {
            update({
                [props.field]: { kind: 'bing', market: 'zh-CN' },
            } as Partial<Settings>);
        }
    };

    const applyUrl = () => {
        const url = parseWebUrl(urlDraft());
        if (!url) {
            setError(t('options.background.invalidUrl'));
            return;
        }
        apply({ kind: 'url', url: url.href });
    };

    const uploadProblemText = (problem: UploadProblem) => {
        switch (problem) {
            case 'empty':
                return t('options.background.uploadEmpty');
            case 'tooLarge':
                return t('options.background.uploadTooLarge', maxMb);
            case 'unsupportedType':
                return t('options.background.uploadUnsupported');
        }
    };

    const onFileChange = async (event: Event) => {
        const input = event.currentTarget as HTMLInputElement;
        const file = input.files?.[0];
        input.value = '';
        if (!file) return;

        const problem = validateUpload(file);
        if (problem) {
            setError(uploadProblemText(problem));
            return;
        }

        setError('');
        setStatus('');
        setBusy(true);
        try {
            const ref = await saveUpload(file);
            apply({ kind: 'upload', ref });
            // 两个背景槽位的上传图都要保留，只清掉不再被引用的旧图。
            await pruneUploads(referencedUploads(settings())).catch((cause) => {
                console.warn('[background] prune uploads failed', cause);
            });
            setStatus(t('options.background.usedFile', file.name));
        } catch (cause) {
            console.error('[background] upload failed', cause);
            setError(t('options.background.uploadFailed'));
        } finally {
            setBusy(false);
        }
    };

    const isSolid = (color: string) => {
        const current = source();
        return current.kind === 'solid' && current.color === color;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <ImageIcon size={16} class="text-primary" />
                    {t(props.titleKey)}
                </CardTitle>
            </CardHeader>
            <CardContent class="flex flex-col gap-4">
                <Tabs
                    value={tab()}
                    onValueChange={(value) => selectTab((value ?? 'default') as SourceKind)}
                    class="gap-3"
                >
                    <TabsList class="w-full">
                        <For each={TABS}>
                            {(item) => (
                                <TabsTrigger value={item.value} class="flex-1">
                                    {t(item.labelKey)}
                                </TabsTrigger>
                            )}
                        </For>
                    </TabsList>

                    <TabsContent value="default" class="flex flex-col gap-3">
                        <p class="text-xs leading-relaxed text-muted-foreground">
                            {t('options.background.defaultHint')}
                        </p>
                    </TabsContent>

                    <TabsContent value="solid" class="flex flex-col gap-3">
                        <div class="flex flex-wrap gap-2">
                            <For each={PALETTE}>
                                {(color) => (
                                    <button
                                        type="button"
                                        class={cn(
                                            'size-8 rounded-full border-2 transition-transform hover:scale-105',
                                            isSolid(color)
                                                ? 'border-foreground'
                                                : 'border-transparent',
                                        )}
                                        style={`background: ${color}`}
                                        title={color}
                                        aria-label={t('options.background.solidAria', color)}
                                        onClick={() => apply({ kind: 'solid', color })}
                                    />
                                )}
                            </For>
                        </div>
                        <p class="text-[11px] text-muted-foreground">
                            {t('options.background.solidHint')}
                        </p>
                    </TabsContent>

                    <TabsContent value="bing" class="flex flex-col gap-3">
                        <Show
                            when={background().url}
                            fallback={
                                <p class="py-6 text-center text-xs text-muted-foreground">
                                    {settled()
                                        ? t('options.background.bingUnavailable')
                                        : t('options.background.bingLoading')}
                                </p>
                            }
                        >
                            <Preview background={background()} previous={previous()} />
                        </Show>
                        <p class="text-[11px] leading-relaxed text-muted-foreground">
                            {t('options.background.bingHint')}
                        </p>
                        <Show when={background().copyright}>
                            <p class="text-[11px] leading-relaxed text-muted-foreground">
                                {background().title ? `${background().title} · ` : ''}
                                <Show when={background().sourceUrl} fallback={background().copyright}>
                                    <a
                                        class="underline underline-offset-2 hover:text-foreground"
                                        href={background().sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {background().copyright}
                                    </a>
                                </Show>
                            </p>
                        </Show>
                    </TabsContent>

                    <TabsContent value="url" class="flex flex-col gap-3">
                        <div class="flex gap-2">
                            <Input
                                class="flex-1 focus-visible:ring-1"
                                value={urlDraft()}
                                placeholder="https://example.com/bg.jpg"
                                aria-label={t('options.background.urlAria')}
                                onInput={(event) => setUrlDraft(event.currentTarget.value)}
                                onKeyDown={(event) => {
                                    if (event.key === 'Enter') applyUrl();
                                }}
                            />
                            <Button size="sm" onClick={applyUrl}>
                                <Link2 size={16} />
                                {t('common.apply')}
                            </Button>
                        </div>
                        <Show when={background().url}>
                            <Preview background={background()} previous={previous()} />
                        </Show>
                        <p class="text-[11px] leading-relaxed text-muted-foreground">
                            {t('options.background.urlHint')}
                        </p>
                    </TabsContent>

                    <TabsContent value="upload" class="flex flex-col gap-3">
                        <div class="flex items-center gap-2">
                            <Button
                                size="sm"
                                onClick={() => fileInput?.click()}
                                disabled={busy()}
                            >
                                <Upload size={16} />
                                {t('options.background.chooseImage')}
                            </Button>
                            <span class="text-[11px] text-muted-foreground">
                                {t('options.background.imageTypes', maxMb)}
                            </span>
                        </div>
                        <input
                            ref={(element) => {
                                fileInput = element;
                            }}
                            type="file"
                            accept="image/*"
                            class="hidden"
                            aria-hidden="true"
                            tabindex={-1}
                            onChange={onFileChange}
                        />
                        <Show when={background().url}>
                            <Preview background={background()} previous={previous()} />
                        </Show>
                        <p class="text-[11px] leading-relaxed text-muted-foreground">
                            {t('options.background.uploadHint', maxMb)}
                        </p>
                    </TabsContent>
                </Tabs>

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
    );
}

/** 设置页里的背景预览；和主页 / 设置页整页背景用同一个渲染组件。 */
function Preview(props: { background: ResolvedBackground; previous?: ResolvedBackground }) {
    return (
        <div class="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
            <Background background={props.background} previous={props.previous} />
        </div>
    );
}
