import { PanelRight, RotateCcw, Ruler } from '@lucide/solid';
import { For } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import {
    DEFAULT_SETTINGS,
    LAYOUT_LIMITS,
    PAGE_RAIL_SIDES,
    type LayoutNumberKey,
} from '@/lib/settings';
import { useSettings } from '@/lib/SettingsProvider';
import type { LayoutSettings, PageRailSide } from '@/types/settings';

const RAIL_SIDE_LABELS: Record<PageRailSide, MessageKey> = {
    left: 'options.layout.railLeft',
    right: 'options.layout.railRight',
};

interface NumberField {
    key: LayoutNumberKey;
    labelKey: MessageKey;
    hintKey: MessageKey;
}

const NUMBER_FIELDS: NumberField[] = [
    {
        key: 'cellSize',
        labelKey: 'options.layout.cellSize',
        hintKey: 'options.layout.cellSizeHint',
    },
    { key: 'gap', labelKey: 'options.layout.gap', hintKey: 'options.layout.gapHint' },
    {
        key: 'paddingX',
        labelKey: 'options.layout.paddingX',
        hintKey: 'options.layout.paddingXHint',
    },
    {
        key: 'paddingTop',
        labelKey: 'options.layout.paddingTop',
        hintKey: 'options.layout.paddingTopHint',
    },
];

export default function LayoutPage() {
    const { settings, update, updateLayout } = useSettings();
    const { t } = useI18n();

    const commit = (key: LayoutNumberKey, raw: number) => {
        if (!Number.isFinite(raw)) return;

        const { min, max } = LAYOUT_LIMITS[key];
        const next = Math.min(max, Math.max(min, Math.round(raw)));
        if (next === settings().layout[key]) return;

        updateLayout({ [key]: next } as Partial<LayoutSettings>);
    };

    return (
        <div class="flex flex-col gap-5">
            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Ruler size={16} class="text-primary" />
                        {t('options.layout.sizeCard')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <For each={NUMBER_FIELDS}>
                        {(field) => (
                            <div class="flex flex-col gap-2.5">
                                <div class="flex items-baseline justify-between gap-4">
                                    <span class="text-sm font-medium text-foreground">
                                        {t(field.labelKey)}
                                    </span>
                                    <span class="text-xs tabular-nums text-muted-foreground">
                                        {settings().layout[field.key]} px
                                    </span>
                                </div>
                                <Slider
                                    min={LAYOUT_LIMITS[field.key].min}
                                    max={LAYOUT_LIMITS[field.key].max}
                                    step={LAYOUT_LIMITS[field.key].step}
                                    value={[settings().layout[field.key]]}
                                    thumbLabels={[t(field.labelKey)]}
                                    onValueChange={(values) => {
                                        const next = values[0];
                                        if (typeof next === 'number') commit(field.key, next);
                                    }}
                                />
                                <span class="text-xs leading-relaxed text-muted-foreground">
                                    {t(field.hintKey)}
                                </span>
                            </div>
                        )}
                    </For>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <PanelRight size={16} class="text-primary" />
                        {t('options.layout.railCard')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-3">
                    <Tabs
                        value={settings().pageRailSide}
                        onValueChange={(value) => {
                            if (value === 'left' || value === 'right') {
                                update({ pageRailSide: value });
                            }
                        }}
                    >
                        <TabsList class="w-full">
                            <For each={PAGE_RAIL_SIDES}>
                                {(value) => (
                                    <TabsTrigger value={value} class="flex-1">
                                        {t(RAIL_SIDE_LABELS[value])}
                                    </TabsTrigger>
                                )}
                            </For>
                        </TabsList>
                    </Tabs>
                    <p class="text-xs leading-relaxed text-muted-foreground">
                        {t('options.layout.railHint')}
                    </p>
                </CardContent>
            </Card>

            <div class="flex flex-wrap items-center gap-3">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLayout({ ...DEFAULT_SETTINGS.layout })}
                >
                    <RotateCcw size={16} />
                    {t('options.layout.reset')}
                </Button>
                <p class="text-xs text-muted-foreground">
                    {t('options.layout.autoSaveHint')}
                </p>
            </div>
        </div>
    );
}
