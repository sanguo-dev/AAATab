import { Clock3, Eye, Moon } from '@lucide/solid';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { ZEN_IDLE_LIMIT } from '@/lib/settings';
import { useSettings } from '@/lib/use-settings';

const idleLabel = (seconds: number) => (seconds <= 0 ? '关闭' : `${seconds} 秒`);

const cardTitle =
    'flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground';

interface SwitchRowProps {
    label: string;
    hint: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

function SwitchRow(props: SwitchRowProps) {
    return (
        <div class="flex items-center justify-between gap-6 py-1">
            <div class="flex flex-col gap-1">
                <span class="text-sm font-medium text-foreground">{props.label}</span>
                <span class="text-xs leading-relaxed text-muted-foreground">{props.hint}</span>
            </div>
            <Switch
                checked={props.checked}
                onCheckedChange={props.onChange}
                aria-label={props.label}
            />
        </div>
    );
}

export default function ZenPage() {
    const { settings, updateZen } = useSettings();
    const zen = () => settings().zen;

    return (
        <div class="flex flex-col gap-5">
            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Moon size={16} class="text-primary" />
                        启动
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <SwitchRow
                        label="默认启动"
                        hint="打开新标签页时直接进入禅模式，按 Esc 退出。"
                        checked={zen().defaultOn}
                        onChange={(defaultOn) => updateZen({ defaultOn })}
                    />

                    <div class="flex flex-col gap-2.5">
                        <div class="flex items-baseline justify-between gap-4">
                            <span class="text-sm font-medium text-foreground">空闲自动进入</span>
                            <span class="text-xs tabular-nums text-muted-foreground">
                                {idleLabel(zen().idleSeconds)}
                            </span>
                        </div>
                        <Slider
                            min={ZEN_IDLE_LIMIT.min}
                            max={ZEN_IDLE_LIMIT.max}
                            step={ZEN_IDLE_LIMIT.step}
                            value={[zen().idleSeconds]}
                            thumbLabels={['空闲秒数']}
                            onValueChange={(values) => {
                                const next = values[0];
                                if (typeof next === 'number') updateZen({ idleSeconds: next });
                            }}
                        />
                        <span class="text-xs leading-relaxed text-muted-foreground">
                            主页超过这个时间没有操作就进入禅模式；0 表示不自动进入。
                        </span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Clock3 size={16} class="text-primary" />
                        时间
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <div class="flex items-center justify-between gap-6 py-1">
                        <div class="flex flex-col gap-1">
                            <span class="text-sm font-medium text-foreground">时间风格</span>
                            <span class="text-xs leading-relaxed text-muted-foreground">
                                目前只有默认风格，更多风格以后再加。
                            </span>
                        </div>
                        <span class="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                            默认
                        </span>
                    </div>

                    <SwitchRow
                        label="12 小时制"
                        hint="关闭时为 24 小时制。"
                        checked={zen().hour12}
                        onChange={(hour12) => updateZen({ hour12 })}
                    />

                    <SwitchRow
                        label="显示秒"
                        hint="时间后面带秒数。"
                        checked={zen().showSeconds}
                        onChange={(showSeconds) => updateZen({ showSeconds })}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Eye size={16} class="text-primary" />
                        显示内容
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-5">
                    <SwitchRow
                        label="显示时间"
                        hint="禅模式中央的大号时间。"
                        checked={zen().showTime}
                        onChange={(showTime) => updateZen({ showTime })}
                    />
                    <SwitchRow
                        label="显示日期"
                        hint="时间下方的日期和星期。"
                        checked={zen().showDate}
                        onChange={(showDate) => updateZen({ showDate })}
                    />
                    <SwitchRow
                        label="显示问候语"
                        hint="根据时间显示问候，并使用「常规」里设置的名字。"
                        checked={zen().showGreeting}
                        onChange={(showGreeting) => updateZen({ showGreeting })}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
