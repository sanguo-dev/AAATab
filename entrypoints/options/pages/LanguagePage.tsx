import { Languages } from '@lucide/solid';
import { For } from 'solid-js';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useI18n } from '@/lib/i18n/I18nProvider';
import { useSettings } from '@/lib/SettingsProvider';

export default function LanguagePage() {
    const { settings } = useSettings();
    const { t, setLanguage } = useI18n();

    const options = () => [
        { value: 'system' as const, label: t('options.language.system') },
        { value: 'zh-CN' as const, label: t('options.language.native.zhCN') },
        { value: 'en' as const, label: t('options.language.native.en') },
    ];

    return (
        <Card>
            <CardHeader>
                <CardTitle class="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
                    <Languages size={16} class="text-primary" />
                    {t('options.language.cardTitle')}
                </CardTitle>
            </CardHeader>
            <CardContent class="flex flex-col gap-3">
                <Tabs
                    value={settings().language}
                    onValueChange={(value) => {
                        if (value === 'system' || value === 'zh-CN' || value === 'en') {
                            setLanguage(value);
                        }
                    }}
                >
                    <TabsList class="w-full">
                        <For each={options()}>
                            {(option) => (
                                <TabsTrigger value={option.value} class="flex-1">
                                    {option.label}
                                </TabsTrigger>
                            )}
                        </For>
                    </TabsList>
                </Tabs>
                <p class="text-xs leading-relaxed text-muted-foreground">
                    {t('options.language.hint')}
                </p>
            </CardContent>
        </Card>
    );
}
