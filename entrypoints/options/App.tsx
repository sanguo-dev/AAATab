import { SettingsProvider } from '@/lib/use-settings';

import OptionsShell, { type SettingsTab } from './layout/OptionsShell';
import { Router } from './router';

const TABS: SettingsTab[] = [
    { path: '/', label: '常规' },
    { path: '/background', label: '背景' },
    { path: '/layout', label: '主页布局' },
    { path: '/newtab', label: '新标签页' },
    { path: '/data', label: '数据' },
];

export default function App() {
    return (
        <SettingsProvider>
            <Router>
                {(props) => <OptionsShell tabs={TABS}>{props.children}</OptionsShell>}
            </Router>
        </SettingsProvider>
    );
}
