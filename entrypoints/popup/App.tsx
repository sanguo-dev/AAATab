import { ExternalLink, Settings, Sparkles } from '@lucide/solid';
import { browser } from 'wxt/browser';

import { Button } from '@/components/ui/button';
import { I18nProvider, useI18n } from '@/lib/i18n/I18nProvider';
import { SettingsProvider } from '@/lib/SettingsProvider';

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

    const openPage = async (path: '/newtab.html' | '/options.html') => {
        await browser.tabs.create({ url: browser.runtime.getURL(path) });
        window.close();
    };

    return (
        <main class="w-72 bg-card p-4 text-card-foreground">
            <header class="mb-4 flex items-center gap-2">
                <Sparkles size={18} class="text-primary" />
                <span class="text-sm font-semibold tracking-wide">AAATab</span>
            </header>

            <div class="flex flex-col gap-2">
                <Button
                    size="sm"
                    class="w-full justify-start"
                    onClick={() => openPage('/newtab.html')}
                >
                    <ExternalLink size={16} />
                    {t('popup.openNewTab')}
                </Button>
                <Button
                    variant="ghost"
                    size="sm"
                    class="w-full justify-start"
                    onClick={() => openPage('/options.html')}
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
