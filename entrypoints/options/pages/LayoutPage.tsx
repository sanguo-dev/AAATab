import { Eye, LayoutGrid, RotateCcw, Ruler } from '@lucide/solid';
import { For } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { DEFAULT_SETTINGS, LAYOUT_LIMITS, type LayoutNumberKey } from '@/lib/settings';
import { useSettings } from '@/lib/use-settings';
import type { CellAlign, LayoutSettings } from '@/types/settings';

const ALIGN_OPTIONS: { value: CellAlign; label: string }[] = [
    { value: 'left', label: '靠左' },
    { value: 'center', label: '居中' },
    { value: 'right', label: '靠右' },
];

interface NumberField {
    key: LayoutNumberKey;
    label: string;
    hint: string;
}

const NUMBER_FIELDS: NumberField[] = [
    {
        key: 'cellSize',
        label: '格子大小',
        hint: '单个格子的边长；格子里的图标和标题会跟着同比例缩放。',
    },
    { key: 'gap', label: '格子间距', hint: '相邻格子之间的横向、纵向距离。' },
    { key: 'paddingX', label: '左右留白', hint: '格子区域距离页面左右两边的距离。' },
    {
        key: 'paddingTop',
        label: '顶部距离',
        hint: '格子区域距离页面顶部的距离，也是搜索框所在那条区域的高度。',
    },
];

export default function LayoutPage() {
    const { settings, update, updateLayout } = useSettings();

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
                        <LayoutGrid size={16} class="text-primary" />
                        对齐方式
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-3">
                    <Tabs
                        value={settings().layout.align}
                        onValueChange={(value) => {
                            if (value) updateLayout({ align: value as CellAlign });
                        }}
                    >
                        <TabsList class="w-full">
                            <For each={ALIGN_OPTIONS}>
                                {(option) => (
                                    <TabsTrigger value={option.value} class="flex-1">
                                        {option.label}
                                    </TabsTrigger>
                                )}
                            </For>
                        </TabsList>
                    </Tabs>
                    <p class="text-xs leading-relaxed text-muted-foreground">
                        控制整行格子从左、居中还是从右开始排；最后一行没排满时最明显。
                    </p>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Ruler size={16} class="text-primary" />
                        尺寸与留白
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <For each={NUMBER_FIELDS}>
                        {(field) => (
                            <div class="flex flex-col gap-2.5">
                                <div class="flex items-baseline justify-between gap-4">
                                    <span class="text-sm font-medium text-foreground">
                                        {field.label}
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
                                    thumbLabels={[field.label]}
                                    onValueChange={(values) => {
                                        const next = values[0];
                                        if (typeof next === 'number') commit(field.key, next);
                                    }}
                                />
                                <span class="text-xs leading-relaxed text-muted-foreground">
                                    {field.hint}
                                </span>
                            </div>
                        )}
                    </For>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Eye size={16} class="text-primary" />
                        页面
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div class="flex items-center justify-between gap-6 py-1">
                        <div class="flex flex-col gap-1">
                            <span class="text-sm font-medium text-foreground">显示页码</span>
                            <span class="text-xs leading-relaxed text-muted-foreground">
                                滚动或切换页面时短暂显示底部的页码指示器。
                            </span>
                        </div>
                        <Switch
                            checked={settings().showPageDots}
                            onCheckedChange={(showPageDots) => update({ showPageDots })}
                            aria-label="显示页码"
                        />
                    </div>
                </CardContent>
            </Card>

            <div class="flex flex-wrap items-center gap-3">
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => updateLayout({ ...DEFAULT_SETTINGS.layout })}
                >
                    <RotateCcw size={16} />
                    恢复默认
                </Button>
                <p class="text-xs text-muted-foreground">
                    修改会自动保存；已经打开的新标签页会同步更新。
                </p>
            </div>
        </div>
    );
}
