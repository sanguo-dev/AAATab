import { Show, createSignal } from 'solid-js';

import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { SettingsProvider } from '@/lib/SettingsProvider';

import HomeMode from './pages/HomeMode';
import ZenMode from './pages/ZenMode';

export default function App() {
    const [zenOpen, setZenOpen] = createSignal(false);

    return (
        <SettingsProvider>
            <I18nProvider>
                <HomeMode zenOpen={zenOpen()} onOpenZen={() => setZenOpen(true)} />
                <Show when={zenOpen()}>
                    <ZenMode onExit={() => setZenOpen(false)} />
                </Show>
            </I18nProvider>
        </SettingsProvider>
    );
}
