import { Show, createSignal, onSettled } from 'solid-js';

import { useSettings } from '@/lib/use-settings';

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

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

const formatPeriod = (date: Date) => (date.getHours() < 12 ? '上午' : '下午');

function formatDate(date: Date): string {
    const weekday = WEEKDAYS[date.getDay()];
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日 ${weekday}`;
}

function greeting(hour: number): string {
    if (hour < 5) return '夜深了';
    if (hour < 9) return '早上好';
    if (hour < 12) return '上午好';
    if (hour < 14) return '中午好';
    if (hour < 18) return '下午好';
    if (hour < 23) return '晚上好';
    return '夜深了';
}

/**
 * 禅模式：整页覆盖在主页上的极简时钟。
 *
 * 不参与主页的滚动，也不改主页的 DOM；退出只按 Esc（或外部把 open 置回 false）。
 */
export default function ZenMode(props: { onExit: () => void }) {
    const { settings } = useSettings();
    const [now, setNow] = createSignal(new Date());

    const zen = () => settings().zen;
    const greetingText = () => {
        const name = settings().displayName.trim() || '朋友';
        return `${greeting(now().getHours())}，${name}`;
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
            aria-label="禅模式"
        >
            <Show when={zen().showGreeting}>
                <p class="text-lg font-light text-muted-foreground">{greetingText()}</p>
            </Show>

            <Show when={zen().showTime}>
                <div class="flex items-baseline justify-center gap-3">
                    <Show when={zen().hour12}>
                        <span class="text-2xl font-light text-muted-foreground">
                            {formatPeriod(now())}
                        </span>
                    </Show>
                    <span class="bg-linear-to-b from-white to-blue-200 bg-clip-text font-extralight leading-none tracking-tighter text-transparent tabular-nums text-[clamp(3.5rem,15vw,9rem)]">
                        {formatClock(now(), zen().hour12, zen().showSeconds)}
                    </span>
                </div>
            </Show>

            <Show when={zen().showDate}>
                <p class="text-sm tracking-[0.18em] text-muted-foreground">{formatDate(now())}</p>
            </Show>

            <p class="absolute bottom-6 text-xs text-muted-foreground/50">按 Esc 退出禅模式</p>
        </div>
    );
}
