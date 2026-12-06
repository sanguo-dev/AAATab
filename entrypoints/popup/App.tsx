import { ExternalLink, Settings, Sparkles } from '@lucide/solid';

import { Button } from '@/components/ui/button';
import { I18nProvider, useI18n } from '@/lib/i18n';
import { openNewTabPage, openOptionsPage } from '@/lib/pages';
import { SettingsProvider } from '@/lib/use-settings';

export default function App() {
    return (
        <SettingsProvider>
            <I18nProvider>
                <PopupView />
            </I18nProvider>
        </SettingsProvider>
    );
}

function PopupView() {
    const { t } = useI18n();

    const openNewTab = async () => {
        await openNewTabPage();
        window.close();
    };

    const openSettings = async () => {
        await openOptionsPage();
        window.close();
    };

    return (
        <main class="w-72 bg-card p-4 text-card-foreground">
            <header class="mb-4 flex items-center gap-2">
                <Sparkles size={18} class="text-primary" />
                <span class="text-sm font-semibold tracking-wide">AAATab</span>
            </header>

            <div class="flex flex-col gap-2">
                <Button size="sm" class="w-full justify-start" onClick={openNewTab}>
                    <ExternalLink size={16} />
                    {t('popup.openNewTab')}
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    class="w-full justify-start"
                    onClick={openSettings}
                >
                    <Settings size={16} />
                    {t('popup.settings')}
                </Button>
            </div>

            <p class="mt-4 text-[0.7rem] leading-relaxed text-muted-foreground">
                {t('popup.enabled')}
            </p>
        </main>
    );
}
