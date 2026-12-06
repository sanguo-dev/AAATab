import { UserRound } from '@lucide/solid';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useI18n } from '@/lib/i18n';
import { useSettings } from '@/lib/use-settings';

export default function GeneralPage() {
    const { settings, update } = useSettings();
    const { t } = useI18n();

    return (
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
    );
}
