import { LayoutGrid, RotateCcw, Ruler } from '@lucide/solid';
import { For } from 'solid-js';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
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
    { key: 'cellSize', label: '格子大小', hint: '单个格子的边长（正方形）。' },
    { key: 'gap', label: '格子间距', hint: '相邻格子之间的横向、纵向距离。' },
    { key: 'paddingX', label: '左右留白', hint: '格子区域距离页面左右两边的距离。' },
    {
        key: 'paddingTop',
        label: '顶部距离',
        hint: '格子区域距离页面顶部的距离；小于 200 时可能和搜索框重叠。',
    },
];

export default function LayoutPage() {
    const { settings, updateLayout } = useSettings();

    const commit = (key: LayoutNumberKey, raw: number, clamp: boolean) => {
        if (!Number.isFinite(raw)) return;

        const { min, max } = LAYOUT_LIMITS[key];
        const value = Math.round(raw);

        // 输入过程中的中间值（比如刚敲了一个 1）先不写，失焦时再夹到范围内。
        if (!clamp && (value < min || value > max)) return;

        const next = Math.min(max, Math.max(min, value));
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
                <CardContent class="flex flex-col gap-5">
                    <For each={NUMBER_FIELDS}>
                        {(field) => (
                            <div class="flex items-center justify-between gap-6 py-1">
                                <div class="flex flex-col gap-1">
                                    <Label for={`layout-${field.key}`}>{field.label}</Label>
                                    <span class="text-xs leading-relaxed text-muted-foreground">
                                        {field.hint}
                                    </span>
                                </div>
                                <div class="flex flex-none items-center gap-2">
                                    <Input
                                        id={`layout-${field.key}`}
                                        type="number"
                                        inputmode="numeric"
                                        class="w-20 text-right tabular-nums"
                                        min={LAYOUT_LIMITS[field.key].min}
                                        max={LAYOUT_LIMITS[field.key].max}
                                        step={LAYOUT_LIMITS[field.key].step}
                                        value={settings().layout[field.key]}
                                        onInput={(event) =>
                                            commit(
                                                field.key,
                                                event.currentTarget.valueAsNumber,
                                                false,
                                            )
                                        }
                                        onChange={(event) =>
                                            commit(
                                                field.key,
                                                event.currentTarget.valueAsNumber,
                                                true,
                                            )
                                        }
                                    />
                                    <span class="text-xs text-muted-foreground">px</span>
                                </div>
                            </div>
                        )}
                    </For>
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
