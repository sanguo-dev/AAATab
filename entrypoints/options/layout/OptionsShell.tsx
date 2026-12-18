import { Sparkles } from '@lucide/solid';
import { useLocation } from '@solidjs/router';
import type { JSX } from '@solidjs/web';
import { For, createEffect } from 'solid-js';

import Background from '@/components/layout/Background';
import { OPTIONS_BACKGROUND_CACHE } from '@/lib/background';
import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { useSettings } from '@/lib/SettingsProvider';
import { useResolvedBackground } from '@/lib/useResolvedBackground';

export interface SettingsTab {
    path: string;
    labelKey: MessageKey;
}

interface OptionsShellProps {
    tabs: readonly SettingsTab[];
    children: JSX.Element;
}

export default function OptionsShell(props: OptionsShellProps) {
    const location = useLocation();
    const { t } = useI18n();
    const { settings } = useSettings();
    const { background, previous } = useResolvedBackground(
        () => settings().optionsBackground,
        OPTIONS_BACKGROUND_CACHE,
    );

    const isActive = (path: string) => location.pathname === path;
    const currentTab = () => props.tabs.find((tab) => tab.path === location.pathname);
    const pageTitle = () => t(currentTab()?.labelKey ?? 'options.shell.settings');

    createEffect(
        () => t('options.title'),
        (title) => {
            document.title = title;
        },
    );

    return (
        <div class="relative min-h-screen bg-background text-foreground">
            <Background background={background()} previous={previous()} dim class="fixed" />

            <div class="relative z-10 flex min-h-screen flex-col">
                <header class="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur">
                    <div class="mx-auto flex w-full max-w-4xl items-center gap-4 px-4 py-3">
                        <div class="flex shrink-0 items-center gap-2">
                            <Sparkles size={18} class="text-primary" />
                            <span class="text-sm font-semibold tracking-wide">AAATab</span>
                        </div>

                        <nav
                            class="no-scrollbar flex min-w-0 flex-1 items-center gap-1 overflow-x-auto"
                            aria-label={t('options.shell.navAria')}
                        >
                            <For each={props.tabs}>
                                {(tab) => (
                                    <a
                                        href={`#${tab.path}`}
                                        class={`shrink-0 whitespace-nowrap rounded-lg px-3 py-2 text-sm transition-colors ${
                                            isActive(tab.path)
                                                ? 'bg-accent font-medium text-accent-foreground'
                                                : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
                                        }`}
                                        aria-current={isActive(tab.path) ? 'page' : undefined}
                                    >
                                        {t(tab.labelKey)}
                                    </a>
                                )}
                            </For>
                        </nav>
                    </div>
                </header>

                <main class="mx-auto flex w-full max-w-4xl flex-1 flex-col gap-5 px-4 py-10 sm:py-14">
                    <header class="mb-1">
                        <h1 class="text-3xl font-semibold tracking-tight">{pageTitle()}</h1>
                        <p class="mt-2 text-sm text-muted-foreground">
                            {t('options.shell.subtitle')}
                        </p>
                    </header>

                    {props.children}

                    <footer class="mt-2 text-center text-xs tracking-wider text-muted-foreground/50">
                        AAATab · WXT + Solid 2
                    </footer>
                </main>
            </div>
        </div>
    );
}
