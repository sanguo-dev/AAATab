import { I18nProvider } from '@/lib/i18n/I18nProvider';
import { SettingsProvider } from '@/lib/SettingsProvider';

import OptionsShell, { type SettingsTab } from './layout/OptionsShell';
import { Router } from './router';

const TABS: SettingsTab[] = [
    { path: '/', labelKey: 'options.tabs.general' },
    { path: '/language', labelKey: 'options.tabs.language' },
    { path: '/background', labelKey: 'options.tabs.background' },
    { path: '/layout', labelKey: 'options.tabs.layout' },
    { path: '/zen', labelKey: 'options.tabs.zen' },
    { path: '/data', labelKey: 'options.tabs.data' },
];

export default function App() {
    return (
        <SettingsProvider>
            <I18nProvider>
                <Router>
                    {(props) => <OptionsShell tabs={TABS}>{props.children}</OptionsShell>}
                </Router>
            </I18nProvider>
        </SettingsProvider>
    );
}
