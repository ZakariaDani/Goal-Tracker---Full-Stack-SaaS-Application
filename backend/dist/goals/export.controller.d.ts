import type { Response } from 'express';
import { ExportService } from './export.service';
export declare class ExportController {
    private readonly exportService;
    constructor(exportService: ExportService);
    exportPDF(user: any, res: Response): Promise<void>;
    exportCSV(user: any, type: "goals" | "deposits" | undefined, res: Response): Promise<void>;
}
