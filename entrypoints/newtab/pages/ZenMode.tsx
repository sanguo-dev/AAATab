import { Show, createMemo, createSignal, onSettled } from 'solid-js';

import { useI18n } from '@/lib/i18n/I18nProvider';
import type { MessageKey } from '@/lib/i18n/messages';
import { useSettings } from '@/lib/SettingsProvider';

const pad = (value: number) => String(value).padStart(2, '0');

/** 24 小时制补零到两位；12 小时制不补零，配合「上午 / 下午」读起来更自然。 */
function formatClock(date: Date, hour12: boolean, showSeconds: boolean): string {
    const hour24 = date.getHours();
    const hour = hour12 ? hour24 % 12 || 12 : hour24;
    const head = hour12 ? String(hour) : pad(hour);
    const tail = showSeconds
        ? `${pad(date.getMinutes())}:${pad(date.getSeconds())}`
        : pad(date.getMinutes());

    return `${head}:${tail}`;
}

function greetingKey(hour: number): MessageKey {
    if (hour < 5) return 'newtab.zen.greetings.lateNight';
    if (hour < 9) return 'newtab.zen.greetings.morning';
    if (hour < 12) return 'newtab.zen.greetings.forenoon';
    if (hour < 14) return 'newtab.zen.greetings.noon';
    if (hour < 18) return 'newtab.zen.greetings.afternoon';
    if (hour < 23) return 'newtab.zen.greetings.evening';
    return 'newtab.zen.greetings.lateNight';
}

/**
 * 禅模式：整页覆盖在主页上的极简时钟。
 *
 * 不参与主页的滚动，也不改主页的 DOM；退出只按 Esc（或外部把 open 置回 false）。
 */
export default function ZenMode(props: { onExit: () => void }) {
    const { settings } = useSettings();
    const { locale, t } = useI18n();
    const [now, setNow] = createSignal(new Date());

    const zen = () => settings().zen;

    const dateFormatter = createMemo(
        () =>
            new Intl.DateTimeFormat(locale(), {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                weekday: 'long',
            }),
    );
    const periodFormatter = createMemo(
        () => new Intl.DateTimeFormat(locale(), { hour: 'numeric', hour12: true }),
    );

    const period = (date: Date) =>
        periodFormatter().formatToParts(date).find((part) => part.type === 'dayPeriod')?.value;

    const greetingText = () => {
        const name = settings().displayName.trim() || t('common.friend');
        return t('newtab.zen.greetingLine', t(greetingKey(now().getHours())), name);
    };

    onSettled(() => {
        // 每秒对齐一次；不显示秒时只是多算几次，开销可以忽略。
        const timer = window.setInterval(() => setNow(new Date()), 1000);

        // 后台标签页的定时器会被节流，切回来先把时间对齐。
        const onVisibility = () => {
            if (document.visibilityState === 'visible') setNow(new Date());
        };
        const onKeyDown = (event: KeyboardEvent) => {
            if (event.key !== 'Escape') return;
            event.preventDefault();
            props.onExit();
        };

        document.addEventListener('visibilitychange', onVisibility);
        document.addEventListener('keydown', onKeyDown, true);

        return () => {
            window.clearInterval(timer);
            document.removeEventListener('visibilitychange', onVisibility);
            document.removeEventListener('keydown', onKeyDown, true);
        };
    });

    return (
        <div
            class="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/95 px-6 text-center backdrop-blur-3xl"
            role="dialog"
            aria-modal="true"
            aria-label={t('newtab.zen.ariaLabel')}
        >
            <Show when={zen().showGreeting}>
                <p class="text-lg font-light text-muted-foreground">{greetingText()}</p>
            </Show>

            <Show when={zen().showTime}>
                <div class="flex items-baseline justify-center gap-3">
                    <Show when={zen().hour12}>
                        <span class="text-2xl font-light text-muted-foreground">
                            {period(now())}
                        </span>
                    </Show>
                    <span class="bg-linear-to-b from-white to-blue-200 bg-clip-text font-extralight leading-none tracking-tighter text-transparent tabular-nums text-[clamp(3.5rem,15vw,9rem)]">
                        {formatClock(now(), zen().hour12, zen().showSeconds)}
                    </span>
                </div>
            </Show>

            <Show when={zen().showDate}>
                <p class="text-sm tracking-[0.18em] text-muted-foreground">
                    {dateFormatter().format(now())}
                </p>
            </Show>

            <p class="absolute bottom-6 text-xs text-muted-foreground/50">
                {t('newtab.zen.exitHint')}
            </p>
        </div>
    );
}
