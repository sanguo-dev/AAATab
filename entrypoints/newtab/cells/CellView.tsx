import type { Cell } from '@/types/dashboard';

import LinkCell from './LinkCell';
import WidgetCell from './WidgetCell';

/**
 * 两种 cell 的唯一分发点：
 * - `link` → `LinkCell`
 * - `widget` → `WidgetCell`（系统小组件，按 id 查注册表）
 */
export default function CellView(props: { cell: Cell }) {
    const cell = props.cell;

    return cell.kind === 'link' ? <LinkCell cell={cell} /> : <WidgetCell cell={cell} />;
}
