import { Image as ImageIcon, Link2, Upload } from '@lucide/solid';
import { For, Show, createEffect, createSignal, onSettled } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { resolveBackground } from '@/lib/background';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { BACKGROUND_COLORS } from '@/lib/palette';
import { parseWebUrl } from '@/lib/net';
import { useSettings } from '@/lib/SettingsProvider';
import {
    MAX_UPLOAD_BYTES,
    pruneUploads,
    saveUpload,
    validateUpload,
    type UploadProblem,
} from '@/lib/uploads';
import { cn } from '@/lib/utils';
import type { BackgroundSource, ResolvedBackground } from '@/types/background';

type SourceKind = BackgroundSource['kind'];

/** 预设色 = 主题里的深色 + 图标页那组强调色。 */
const PALETTE = BACKGROUND_COLORS;

const TABS: { value: SourceKind; labelKey: MessageKey }[] = [
    { value: 'default', labelKey: 'options.background.tabs.default' },
    { value: 'solid', labelKey: 'options.background.tabs.solid' },
    { value: 'bing', labelKey: 'options.background.tabs.bing' },
    { value: 'url', labelKey: 'options.background.tabs.url' },
    { value: 'upload', labelKey: 'options.background.tabs.upload' },
];

export default function BackgroundPage() {
    const { settings, update } = useSettings();
    const { t } = useI18n();
    const maxMb = MAX_UPLOAD_BYTES / 1024 / 1024;

    const initial = settings().background;
    const [tab, setTab] = createSignal<SourceKind>(initial.kind);
    const [resolved, setResolved] = createSignal<ResolvedBackground>();
    const [urlDraft, setUrlDraft] = createSignal(initial.kind === 'url' ? initial.url : '');
    const [status, setStatus] = createSignal('');
    const [error, setError] = createSignal('');
    const [busy, setBusy] = createSignal(false);

    let fileInput: HTMLInputElement | undefined;
    /** 异步解析的代号：只让最后一次的结果落地，顺便释放过期的 `blob:`。 */
    let generation = 0;
    let disposePreview: (() => void) | undefined;
    /** 同一份来源只解析一次：挂载时 onSettled 和 effect 会各触发一次，别重复请求。 */
    let lastSource: BackgroundSource | undefined;
    const [settled, setSettled] = createSignal(false);

    const refresh = (source: BackgroundSource) => {
        if (source === lastSource) return;
        lastSource = source;

        const id = ++generation;
        setSettled(false);

        void resolveBackground(source)
            .then((next) => {
                if (id !== generation) {
                    next.dispose?.();
                    return;
                }
                disposePreview?.();
                disposePreview = next.dispose;
                setResolved(next);
                setSettled(true);
            })
            .catch(() => {
                if (id !== generation) return;
                setResolved(undefined);
                setSettled(true);
            });
    };

    onSettled(() => {
        refresh(settings().background);
        return () => disposePreview?.();
    });

    /**
     * 设置是异步读回来的。这个 effect 同时负责两件事：把页签 / 地址框对齐到
     * 当前来源，以及重新解析预览图——两个 effect 各订阅一次只会多跑一遍。
     */
    createEffect(
        () => settings().background,
        (source) => {
            setTab(source.kind);
            if (source.kind === 'url') setUrlDraft(source.url);
            refresh(source);
        },
    );

    const apply = (background: BackgroundSource) => {
        setError('');
        setStatus('');
        update({ background });
        setTab(background.kind);
    };

    const selectTab = (kind: SourceKind) => {
        setTab(kind);
        setStatus('');
        setError('');

        if (kind === 'default') update({ background: { kind: 'default' } });
        if (kind === 'bing') update({ background: { kind: 'bing', market: 'zh-CN' } });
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
            // 背景只有一个槽位：换新图时把库里的旧图清掉。
            await pruneUploads([ref]);
            apply({ kind: 'upload', ref });
            setStatus(t('options.background.usedFile', file.name));
        } catch (cause) {
            console.error('[background] upload failed', cause);
            setError(t('options.background.uploadFailed'));
        } finally {
            setBusy(false);
        }
    };

    const isSolid = (color: string) => {
        const source = settings().background;
        return source.kind === 'solid' && source.color === color;
    };

    return (
        <Card>
            <CardHeader>
                <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <ImageIcon size={16} class="text-primary" />
                    {t('options.background.cardTitle')}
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
                            when={resolved()?.url}
                            fallback={
                                <p class="py-6 text-center text-xs text-muted-foreground">
                                    {settled()
                                        ? t('options.background.bingUnavailable')
                                        : t('options.background.bingLoading')}
                                </p>
                            }
                        >
                            <Preview url={resolved()!.url!} />
                        </Show>
                        <p class="text-[11px] leading-relaxed text-muted-foreground">
                            {t('options.background.bingHint')}
                        </p>
                        <Show when={resolved()?.copyright}>
                            <p class="text-[11px] leading-relaxed text-muted-foreground">
                                {resolved()!.title ? `${resolved()!.title} · ` : ''}
                                <Show when={resolved()?.sourceUrl} fallback={resolved()!.copyright}>
                                    <a
                                        class="underline underline-offset-2 hover:text-foreground"
                                        href={resolved()!.sourceUrl}
                                        target="_blank"
                                        rel="noreferrer"
                                    >
                                        {resolved()!.copyright}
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
                        <Show when={resolved()?.url}>
                            <Preview url={resolved()!.url!} />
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
                        <Show when={resolved()?.url}>
                            <Preview url={resolved()!.url!} />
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

function Preview(props: { url: string }) {
    return (
        <div class="aspect-video w-full overflow-hidden rounded-xl border border-border bg-muted">
            <img src={props.url} alt="" class="h-full w-full object-cover" />
        </div>
    );
}
