import type { DashboardData } from './dashboard';

/** 备份内容摘要：给页面提示「导出了几页、几个图标」。 */
export interface BackupSummary {
    pages: number;
    cells: number;
}

export interface ParsedBackup {
    data: DashboardData;
    summary: BackupSummary;
    /** 备份文件的导出时间；喂一个裸 `DashboardData` 时没有。 */
    exportedAt?: string;
}
