import { Settings, UserRound } from '@lucide/solid';
import { For } from 'solid-js';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { useSettings } from '@/lib/SettingsProvider';
import { SETTINGS_ICON_CORNERS } from '@/lib/settings';
import type { SettingsIconCorner } from '@/types/settings';

/** 每个角对应的文案；顺序沿用 `SETTINGS_ICON_CORNERS`。 */
const CORNER_LABELS: Record<SettingsIconCorner, MessageKey> = {
    'top-left': 'options.general.cornerTopLeft',
    'top-right': 'options.general.cornerTopRight',
    'bottom-left': 'options.general.cornerBottomLeft',
    'bottom-right': 'options.general.cornerBottomRight',
};

export default function GeneralPage() {
    const { settings, update } = useSettings();
    const { t } = useI18n();

    return (
        <div class="flex flex-col gap-5">
            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <UserRound size={16} class="text-primary" />
                        {t('options.general.cardTitle')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-5">
                    <div class="flex flex-col gap-2">
                        <Label for="display-name" class="text-sm font-medium text-foreground">
                            {t('options.general.nameLabel')}
                        </Label>
                        <Input
                            id="display-name"
                            type="text"
                            class="focus-visible:ring-1"
                            value={settings().displayName}
                            maxlength="24"
                            placeholder={t('options.general.namePlaceholder')}
                            autocomplete="off"
                            onInput={(event) => update({ displayName: event.currentTarget.value })}
                        />
                        <p class="text-xs text-muted-foreground">
                            {t('options.general.nameHint')}
                        </p>
                    </div>
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                        <Settings size={16} class="text-primary" />
                        {t('options.general.iconCardTitle')}
                    </CardTitle>
                </CardHeader>
                <CardContent class="flex flex-col gap-3">
                    <Tabs
                        value={settings().settingsIconCorner}
                        onValueChange={(value) => {
                            if (value) update({ settingsIconCorner: value as SettingsIconCorner });
                        }}
                    >
                        <TabsList class="w-full">
                            <For each={SETTINGS_ICON_CORNERS}>
                                {(corner) => (
                                    <TabsTrigger value={corner} class="flex-1">
                                        {t(CORNER_LABELS[corner])}
                                    </TabsTrigger>
                                )}
                            </For>
                        </TabsList>
                    </Tabs>
                    <p class="text-xs leading-relaxed text-muted-foreground">
                        {t('options.general.iconHint')}
                    </p>
                </CardContent>
            </Card>
        </div>
    );
}
