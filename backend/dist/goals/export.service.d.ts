import { PrismaService } from '../prisma/prisma.service';
import { SubscriptionsService } from '../subscriptions/subscriptions.service';
export declare class ExportService {
    private readonly prisma;
    private readonly subscriptionsService;
    constructor(prisma: PrismaService, subscriptionsService: SubscriptionsService);
    exportToPDF(userId: string): Promise<{
        buffer: Buffer;
        filename: string;
    }>;
    exportToCSV(userId: string, type: 'goals' | 'deposits'): Promise<{
        csv: string;
        filename: string;
    }>;
    private exportGoalsToCSV;
    private exportDepositsToCSV;
}
