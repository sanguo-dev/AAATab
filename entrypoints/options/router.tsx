import { createRouter, hashHistory } from '@solidjs/router';

import BackgroundPage from './pages/BackgroundPage';
import DataPage from './pages/DataPage';
import GeneralPage from './pages/GeneralPage';
import LanguagePage from './pages/LanguagePage';
import LayoutPage from './pages/LayoutPage';
import ZenPage from './pages/ZenPage';

export const Router = createRouter({
    routes: [
        { path: '/', component: GeneralPage },
        { path: '/language', component: LanguagePage },
        { path: '/background', component: BackgroundPage },
        { path: '/layout', component: LayoutPage },
        { path: '/zen', component: ZenPage },
        { path: '/data', component: DataPage },
        // Extension routes are fixed; an unknown hash just falls back to general settings.
        { path: '*', component: GeneralPage },
    ],
    history: hashHistory(),
});

export const { paths } = Router;
