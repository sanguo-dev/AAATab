import { Clock3, Eye, Moon } from '@lucide/solid';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { useSettings } from '@/lib/SettingsProvider';
import { ZEN_IDLE_LIMIT } from '@/lib/settings';

const cardTitle =
    'flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground';

interface SwitchRowProps {
    labelKey: MessageKey;
    hintKey: MessageKey;
    checked: boolean;
    onChange: (checked: boolean) => void;
}

function SwitchRow(props: SwitchRowProps) {
    const { t } = useI18n();

    return (
        <div class="flex items-center justify-between gap-6 py-1">
            <div class="flex flex-col gap-1">
                <span class="text-sm font-medium text-foreground">{t(props.labelKey)}</span>
                <span class="text-xs leading-relaxed text-muted-foreground">
                    {t(props.hintKey)}
                </span>
            </div>
            <Switch
                checked={props.checked}
                onCheckedChange={props.onChange}
                aria-label={t(props.labelKey)}
            />
        </div>
    );
}

export default function ZenPage() {
    const { settings, updateZen } = useSettings();
    const { t } = useI18n();
    const zen = () => settings().zen;

    return (
        <div class="flex flex-col gap-5">
            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Moon size={16} class="text-primary" />
                        {t('options.zen.startCard')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <SwitchRow
                        labelKey="options.zen.defaultOn"
                        hintKey="options.zen.defaultOnHint"
                        checked={zen().defaultOn}
                        onChange={(defaultOn) => updateZen({ defaultOn })}
                    />

                    <div class="flex flex-col gap-2.5">
                        <div class="flex items-baseline justify-between gap-4">
                            <span class="text-sm font-medium text-foreground">
                                {t('options.zen.idle')}
                            </span>
                            <span class="text-xs tabular-nums text-muted-foreground">
                                {t('options.zen.idleSeconds', zen().idleSeconds)}
                            </span>
                        </div>
                        <Slider
                            min={ZEN_IDLE_LIMIT.min}
                            max={ZEN_IDLE_LIMIT.max}
                            step={ZEN_IDLE_LIMIT.step}
                            value={[zen().idleSeconds]}
                            thumbLabels={[t('options.zen.idleAria')]}
                            onValueChange={(values) => {
                                const next = values[0];
                                if (typeof next === 'number') updateZen({ idleSeconds: next });
                            }}
                        />
                        <span class="text-xs leading-relaxed text-muted-foreground">
                            {t('options.zen.idleHint')}
                        </span>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Clock3 size={16} class="text-primary" />
                        {t('options.zen.timeCard')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-6">
                    <div class="flex items-center justify-between gap-6 py-1">
                        <div class="flex flex-col gap-1">
                            <span class="text-sm font-medium text-foreground">
                                {t('options.zen.clockStyle')}
                            </span>
                            <span class="text-xs leading-relaxed text-muted-foreground">
                                {t('options.zen.clockStyleHint')}
                            </span>
                        </div>
                        <span class="rounded-md bg-muted px-2 py-1 text-xs text-muted-foreground">
                            {t('options.zen.defaultStyle')}
                        </span>
                    </div>

                    <SwitchRow
                        labelKey="options.zen.hour12"
                        hintKey="options.zen.hour12Hint"
                        checked={zen().hour12}
                        onChange={(hour12) => updateZen({ hour12 })}
                    />

                    <SwitchRow
                        labelKey="options.zen.showSeconds"
                        hintKey="options.zen.showSecondsHint"
                        checked={zen().showSeconds}
                        onChange={(showSeconds) => updateZen({ showSeconds })}
                    />
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class={cardTitle}>
                        <Eye size={16} class="text-primary" />
                        {t('options.zen.contentCard')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-5">
                    <SwitchRow
                        labelKey="options.zen.showTime"
                        hintKey="options.zen.showTimeHint"
                        checked={zen().showTime}
                        onChange={(showTime) => updateZen({ showTime })}
                    />
                    <SwitchRow
                        labelKey="options.zen.showDate"
                        hintKey="options.zen.showDateHint"
                        checked={zen().showDate}
                        onChange={(showDate) => updateZen({ showDate })}
                    />
                    <SwitchRow
                        labelKey="options.zen.showGreeting"
                        hintKey="options.zen.showGreetingHint"
                        checked={zen().showGreeting}
                        onChange={(showGreeting) => updateZen({ showGreeting })}
                    />
                </CardContent>
            </Card>
        </div>
    );
}
