import type { DashboardData } from './dashboard';
import type { Settings } from './settings';

/** 备份内容摘要：给页面提示「导出了几页、几个图标」。 */
export interface BackupSummary {
    pages: number;
    cells: number;
}

export interface ParsedBackup {
    data: DashboardData;
    /** 备份里带的设置；老备份没有这一项。 */
    settings?: Settings;
    summary: BackupSummary;
    /** 备份文件的导出时间；喂一个裸 `DashboardData` 时没有。 */
    exportedAt?: string;
}
