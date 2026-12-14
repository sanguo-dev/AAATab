import { ChevronLeft, Link, Pencil, Tag } from '@lucide/solid';
import { For, Show, createSignal, onSettled } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { ACCENT_COLORS } from '@/lib/palette';
import { parseWebUrl } from '@/lib/net';
import { cn } from '@/lib/utils';
import type { Cell, IconSource, IconTransform } from '@/types/dashboard';
import type { CustomIconDraft } from '@/types/drawer';
import type { IconCandidate } from '@/types/icons';

import { IconImage, readableTextColor } from '../cells/CellIcon';
import { resolveIconCandidates } from '../../utils/icons/resolve';
import IconCropDialog from './IconCropDialog';

type IconTab = 'online' | 'solid' | 'upload';

/* 纯色图标用的预设色板，和背景页共用 `lib/palette.ts` 里那组强调色。 */
const PALETTE = ACCENT_COLORS;

interface CustomIconPageProps {
    mode: 'add' | 'edit';
    /** 编辑时带着原 cell；添加时不传。 */
    cell?: Cell;
    onBack: () => void;
    onSubmit: (draft: CustomIconDraft) => void;
}

function initialIconState(cell?: Cell): {
    tab: IconTab;
    color: string;
    text: string;
    picked: string | null;
} {
    const icon = cell?.icon;

    if (icon?.kind === 'solid') {
        return { tab: 'solid', color: icon.color, text: icon.text ?? '', picked: null };
    }

    if (icon?.kind === 'favicon' && icon.url) {
        return { tab: 'online', color: PALETTE[0], text: '', picked: icon.url };
    }

    return { tab: 'online', color: PALETTE[0], text: '', picked: null };
}

/** 编辑已有 cell 时，把它那张图标已经裁好的参数带上。 */
function initialTransforms(cell?: Cell): Record<string, IconTransform> {
    const icon = cell?.icon;

    if (icon?.kind === 'favicon' && icon.url && icon.transform) {
        return { [icon.url]: icon.transform };
    }

    return {};
}

/**
 * 抽屉里的「自定义添加 / 编辑图标」二级页面。
 *
 * 地址用来查在线图标；纯色页签给一排颜色和一个"图标位文字"输入；
 * 本地上传还没做。完成时只往上抛一个 draft，由页面层决定新建还是更新 cell。
 */
export default function CustomIconPage(props: CustomIconPageProps) {
    const { t } = useI18n();
    const cell = props.cell;
    const initial = initialIconState(cell);

    const [url, setUrl] = createSignal(cell?.kind === 'link' ? cell.url : '');
    const [title, setTitle] = createSignal(cell?.title ?? '');
    const [tab, setTab] = createSignal<IconTab>(initial.tab);
    const [color, setColor] = createSignal(initial.color);
    const [iconText, setIconText] = createSignal(initial.text);
    const [picked, setPicked] = createSignal<string | null>(initial.picked);
    /** 每张候选图标各自的裁剪参数；没裁过的就没有条目。 */
    const [transforms, setTransforms] = createSignal<Record<string, IconTransform>>(
        initialTransforms(cell),
    );
    /** 正在剪裁的候选地址；`null` 表示对话框关着。 */
    const [cropUrl, setCropUrl] = createSignal<string | null>(null);

    const [candidates, setCandidates] = createSignal<IconCandidate[]>([]);
    const [loading, setLoading] = createSignal(false);

    let request = 0;
    let timer: number | undefined;

    const loadIcons = (value: string) => {
        const id = ++request;

        if (!parseWebUrl(value)) {
            setCandidates([]);
            setLoading(false);
            return;
        }

        setLoading(true);
        void resolveIconCandidates(value)
            .then((list) => {
                if (id === request) setCandidates(list);
            })
            .finally(() => {
                if (id === request) setLoading(false);
            });
    };

    const changeUrl = (value: string) => {
        setUrl(value);
        setPicked(null);
        // 地址换了，候选图标也换了一批，旧的裁剪参数不再适用。
        setTransforms({});
        setCropUrl(null);

        window.clearTimeout(timer);
        timer = window.setTimeout(() => loadIcons(value), 400);
    };

    const openCrop = (value: string) => setCropUrl(value);

    const closeCrop = () => setCropUrl(null);

    const confirmCrop = (value: string, transform: IconTransform) => {
        setTransforms((current) => ({ ...current, [value]: transform }));
        // 剪裁完就选中这张：用户已经明确要它了。
        setPicked(value);
        setCropUrl(null);
    };

    /** 对话框打开时，把这张候选已有的裁剪参数交给它做初始值。 */
    const cropValue = () => {
        const target = cropUrl();
        return target ? transforms()[target] : undefined;
    };

    onSettled(() => {
        if (url().trim()) loadIcons(url());
        return () => window.clearTimeout(timer);
    });

    const canSubmit = () => {
        const valid = parseWebUrl(url().trim()) !== null;
        // 添加必须有地址；编辑时只对链接 cell 强制地址（小组件没有地址可填）。
        return props.mode === 'add' ? valid : cell?.kind === 'link' ? valid : true;
    };

    const submit = () => {
        const value = url().trim();
        const parsed = parseWebUrl(value);

        let icon: IconSource | undefined;
        if (tab() === 'solid') {
            icon = { kind: 'solid', color: color(), text: iconText().trim() || undefined };
        } else if (tab() === 'online') {
            const chosen = picked();
            const transform = chosen ? transforms()[chosen] : undefined;

            icon = chosen
                ? { kind: 'favicon', url: chosen, ...(transform ? { transform } : {}) }
                : { kind: 'favicon' };
        }

        props.onSubmit({
            title: title().trim() || parsed?.hostname || t('common.unnamed'),
            url: value,
            icon,
        });
    };

    return (
        <div class="flex min-h-0 flex-1 flex-col p-4">
            <div class="flex items-center gap-2">
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={t('newtab.custom.back')}
                    onClick={props.onBack}
                >
                    <ChevronLeft size={16} />
                </Button>
                <span class="flex-1 truncate text-base font-medium">
                    {props.mode === 'add'
                        ? t('newtab.custom.addTitle')
                        : t('newtab.drawer.editTitle')}
                </span>
                <Button size="sm" disabled={!canSubmit()} onClick={submit}>
                    {t('newtab.custom.done')}
                </Button>
            </div>

            <div class="mt-6 flex flex-col gap-6">
                <div class="relative">
                    <Link class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        class="pl-8 focus-visible:ring-1"
                        value={url()}
                        placeholder="https://example.com"
                        aria-label={t('newtab.custom.url')}
                        onInput={(event) => changeUrl(event.currentTarget.value)}
                    />
                </div>
                <div class="relative">
                    <Tag class="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                        class="pl-8 focus-visible:ring-1"
                        value={title()}
                        placeholder={t('newtab.custom.namePlaceholder')}
                        aria-label={t('newtab.custom.name')}
                        onInput={(event) => setTitle(event.currentTarget.value)}
                    />
                </div>
            </div>

            <Tabs
                value={tab()}
                onValueChange={(value) => setTab((value ?? 'online') as IconTab)}
                class="mt-6 min-h-0 flex-1 gap-2"
            >
                <TabsList class="w-full">
                    <TabsTrigger value="online" class="flex-1">
                        {t('newtab.custom.onlineTab')}
                    </TabsTrigger>
                    <TabsTrigger value="solid" class="flex-1">
                        {t('newtab.custom.solidTab')}
                    </TabsTrigger>
                    <TabsTrigger value="upload" class="flex-1">
                        {t('newtab.custom.uploadTab')}
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="online" class="min-h-0 flex-1 overflow-y-auto pt-4 scrollbar-thin">
                    <Show
                        when={!loading()}
                        fallback={
                            <p class="py-8 text-center text-xs text-muted-foreground">
                                {t('newtab.custom.loading')}
                            </p>
                        }
                    >
                        <Show
                            when={candidates().length > 0}
                            fallback={
                                <p class="py-8 text-center text-xs text-muted-foreground">
                                    {url().trim()
                                        ? t('newtab.custom.noIconsWithUrl')
                                        : t('newtab.custom.noIconsNoUrl')}
                                </p>
                            }
                        >
                            <div class="grid grid-cols-5 gap-2">
                                <For each={candidates()}>
                                    {(candidate) => (
                                        <div class="group relative aspect-square">
                                            <button
                                                type="button"
                                                class={cn(
                                                    'relative grid h-full w-full place-items-center overflow-hidden rounded-xl border bg-foreground/5 transition-colors hover:bg-foreground/10 focus-visible:outline-none',
                                                    picked() === candidate.url
                                                        ? 'border-primary'
                                                        : 'border-transparent',
                                                )}
                                                title={candidate.url}
                                                aria-label={t('newtab.custom.cropAria', candidate.url)}
                                                onClick={() => openCrop(candidate.url)}
                                            >
                                                <IconImage
                                                    url={candidate.url}
                                                    size={44}
                                                    transform={transforms()[candidate.url]}
                                                />
                                                {/*
                                                 * 悬停提示：笔只是"这里能剪裁"的提示，不参与点击；
                                                 * 点的是下面这个图标本身（整块都是按钮）。
                                                 */}
                                                <span class="pointer-events-none absolute inset-0 grid place-items-center text-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100">
                                                    <Pencil size={16} />
                                                </span>
                                            </button>
                                        </div>
                                    )}
                                </For>
                            </div>
                            <p class="mt-3 text-[11px] text-muted-foreground">
                                {t('newtab.custom.hint')}
                            </p>
                        </Show>
                    </Show>
                </TabsContent>

                <TabsContent value="solid" class="min-h-0 flex-1 overflow-y-auto pt-4 scrollbar-thin">
                    <div class="flex flex-col gap-5">
                        <div class="flex flex-col gap-2">
                            <Label class="text-xs text-muted-foreground">
                                {t('newtab.custom.color')}
                            </Label>
                            <div class="flex flex-wrap gap-2">
                                <For each={PALETTE}>
                                    {(value) => (
                                        <button
                                            type="button"
                                            class={cn(
                                                'size-7 rounded-full border-2 transition-transform hover:scale-105',
                                                color() === value
                                                    ? 'border-foreground'
                                                    : 'border-transparent',
                                            )}
                                            style={`background: ${value}`}
                                            title={value}
                                            aria-label={t('newtab.custom.colorAria', value)}
                                            onClick={() => setColor(value)}
                                        />
                                    )}
                                </For>
                            </div>
                        </div>

                        <div class="flex flex-col gap-2">
                            <Label class="text-xs text-muted-foreground">
                                {t('newtab.custom.iconText')}
                            </Label>
                            <Input
                                class="w-24 focus-visible:ring-1"
                                value={iconText()}
                                maxlength={2}
                                placeholder={t('newtab.custom.iconTextPlaceholder')}
                                aria-label={t('newtab.custom.iconTextAria')}
                                onInput={(event) => setIconText(event.currentTarget.value)}
                            />
                        </div>

                        <div class="flex items-center gap-3">
                            <span
                                class="grid size-12 place-items-center overflow-hidden rounded-lg font-semibold leading-none"
                                style={`background: ${color()}; color: ${readableTextColor(color())}; font-size: 20px;`}
                            >
                                {iconText().trim()}
                            </span>
                            <span class="text-xs text-muted-foreground">
                                {t('newtab.custom.preview')}
                            </span>
                        </div>
                    </div>
                </TabsContent>

                <TabsContent value="upload" class="min-h-0 flex-1 overflow-y-auto pt-4 scrollbar-thin">
                    <p class="py-8 text-center text-xs text-muted-foreground">
                        {t('newtab.custom.uploadUnsupported')}
                    </p>
                </TabsContent>
            </Tabs>

            <IconCropDialog
                url={cropUrl()}
                value={cropValue()}
                onCancel={closeCrop}
                onConfirm={confirmCrop}
            />
        </div>
    );
}
