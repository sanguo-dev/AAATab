import { Show, createEffect, createSignal } from 'solid-js';

import { useSettings } from '@/lib/use-settings';
import type { WidgetProps } from '@/types/cells';

function formatTime(date: Date) {
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
}

/** 距离下一个整分还有多少毫秒。 */
function msUntilNextMinute(now: Date) {
    return 60_000 - (now.getSeconds() * 1000 + now.getMilliseconds());
}

/** 系统小组件：时间。1×1 的格子里只放时间。 */
export default function ClockWidget(_props: WidgetProps) {
    const { settings } = useSettings();
    const [now, setNow] = createSignal(new Date());

    /**
     * 显示的是 HH:MM，只有整分才会变，所以对齐到整分醒一次就够了——每秒
     * `setNow` 一次既白跑，又会连带整块网格重算。关掉时钟时干脆不起定时器。
     */
    createEffect(
        () => settings().showClock,
        (show) => {
            if (!show) return;

            let timer: number | undefined;
            const tick = () => {
                const current = new Date();
                setNow(current);
                timer = window.setTimeout(tick, msUntilNextMinute(current) + 20);
            };

            // 这里不能读 `now()`：那会让 effect 订阅时间信号，每次刷新都把定时器重启一遍。
            // 先对着当前时间校准一次，免得时钟从「关」变「开」时先显示旧时间。
            const start = new Date();
            setNow(start);
            timer = window.setTimeout(tick, msUntilNextMinute(start) + 20);

            // 后台标签页的定时器会被节流，切回来时先把时间对齐一次。
            const onVisibility = () => {
                if (document.visibilityState === 'visible') setNow(new Date());
            };
            document.addEventListener('visibilitychange', onVisibility);

            return () => {
                window.clearTimeout(timer);
                document.removeEventListener('visibilitychange', onVisibility);
            };
        },
    );

    return (
        <section class="flex h-full w-full flex-col items-center justify-center overflow-hidden px-2 text-center">
            <Show when={settings().showClock}>
                {/* 时钟没有图标，编辑态就绕时间本身摆：data-cell-anchor 是删除按钮的锚点。 */}
                <p
                    data-cell-anchor
                    class="m-0 bg-linear-to-b from-white to-blue-200 bg-clip-text font-extralight leading-none tracking-tighter text-transparent tabular-nums text-[clamp(1.5rem,26cqmin,3.5rem)]"
                >
                    {formatTime(now())}
                </p>
            </Show>
        </section>
    );
}
