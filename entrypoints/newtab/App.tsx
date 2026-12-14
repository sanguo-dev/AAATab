import { I18nProvider } from '@/lib/i18n';
import { SettingsProvider } from '@/lib/settings';

import NewTabView from './pages/NewTabView';

export default function App() {
    return (
        <SettingsProvider>
            <I18nProvider>
                <NewTabView />
            </I18nProvider>
        </SettingsProvider>
    );
}
