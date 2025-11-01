import {
  Controller,
  Get,
  Query,
  Res,
  StreamableFile,
} from '@nestjs/common';
import type { Response } from 'express';
import { ExportService } from './export.service';
import { CurrentUser } from '../auth/decorators/user.decorator';

@Controller('api/export')
export class ExportController {
  constructor(private readonly exportService: ExportService) {}

  @Get('pdf')
  async exportPDF(@CurrentUser() user: any, @Res() res: Response) {
    const { buffer, filename } = await this.exportService.exportToPDF(user.id);
    
    res.set({
      'Content-Type': 'application/pdf',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': buffer.length,
    });

    res.send(buffer);
  }

  @Get('csv')
  async exportCSV(
    @CurrentUser() user: any,
    @Query('type') type: 'goals' | 'deposits' = 'goals',
    @Res() res: Response,
  ) {
    const { csv, filename } = await this.exportService.exportToCSV(user.id, type);
    
    res.set({
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="${filename}"`,
      'Content-Length': Buffer.byteLength(csv),
    });

    res.send(csv);
  }
}

