import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { SettingsProvider } from '@/lib/SettingsProvider';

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
