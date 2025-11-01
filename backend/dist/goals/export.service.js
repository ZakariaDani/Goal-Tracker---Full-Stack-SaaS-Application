"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExportService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const subscriptions_service_1 = require("../subscriptions/subscriptions.service");
const pdfkit_1 = __importDefault(require("pdfkit"));
const json2csv_1 = require("json2csv");
let ExportService = class ExportService {
    prisma;
    subscriptionsService;
    constructor(prisma, subscriptionsService) {
        this.prisma = prisma;
        this.subscriptionsService = subscriptionsService;
    }
    async exportToPDF(userId) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        if (!planLimits.hasExportFeature) {
            throw new common_1.ForbiddenException('Export to PDF is a PRO feature. Please upgrade to export your data.');
        }
        const [goals, user] = await Promise.all([
            this.prisma.goal.findMany({
                where: { userId },
                include: {
                    deposits: {
                        orderBy: { date: 'desc' },
                    },
                },
                orderBy: { createdAt: 'desc' },
            }),
            this.prisma.user.findUnique({ where: { id: userId } }),
        ]);
        return new Promise((resolve, reject) => {
            const doc = new pdfkit_1.default({ margin: 50 });
            const chunks = [];
            doc.on('data', (chunk) => chunks.push(chunk));
            doc.on('end', () => {
                const buffer = Buffer.concat(chunks);
                const filename = `savings-goals-${new Date().toISOString().split('T')[0]}.pdf`;
                resolve({ buffer, filename });
            });
            doc.on('error', reject);
            doc.fontSize(24).font('Helvetica-Bold').text('Savings Goals Report', { align: 'center' });
            doc.moveDown(0.5);
            doc.fontSize(10).font('Helvetica').text(`Generated: ${new Date().toLocaleDateString()}`, { align: 'center' });
            doc.fontSize(10).text(`User: ${user?.email || 'N/A'}`, { align: 'center' });
            doc.moveDown(2);
            const totalTarget = goals.reduce((sum, goal) => sum + goal.targetAmount, 0);
            const totalDeposited = goals.reduce((sum, goal) => sum + goal.deposits.reduce((s, d) => s + d.amount, 0), 0);
            const completedGoals = goals.filter(goal => {
                const deposited = goal.deposits.reduce((s, d) => s + d.amount, 0);
                return deposited >= goal.targetAmount;
            }).length;
            doc.fontSize(16).font('Helvetica-Bold').text('Summary', { underline: true });
            doc.moveDown(0.5);
            doc.fontSize(12).font('Helvetica');
            doc.text(`Total Goals: ${goals.length}`);
            doc.text(`Completed Goals: ${completedGoals}`);
            doc.text(`Active Goals: ${goals.length - completedGoals}`);
            doc.text(`Total Target: $${totalTarget.toFixed(2)}`);
            doc.text(`Total Deposited: $${totalDeposited.toFixed(2)}`);
            doc.text(`Overall Progress: ${totalTarget > 0 ? ((totalDeposited / totalTarget) * 100).toFixed(1) : 0}%`);
            doc.moveDown(2);
            doc.fontSize(16).font('Helvetica-Bold').text('Goals Details', { underline: true });
            doc.moveDown(1);
            goals.forEach((goal, index) => {
                const deposited = goal.deposits.reduce((s, d) => s + d.amount, 0);
                const progress = Math.min((deposited / goal.targetAmount) * 100, 100);
                doc.fontSize(14).font('Helvetica-Bold').text(`${index + 1}. ${goal.name}`);
                doc.fontSize(10).font('Helvetica');
                if (goal.description) {
                    doc.text(`Description: ${goal.description}`);
                }
                if (goal.category) {
                    doc.text(`Category: ${goal.category}`);
                }
                doc.text(`Target Amount: $${goal.targetAmount.toFixed(2)}`);
                doc.text(`Total Deposited: $${deposited.toFixed(2)}`);
                doc.text(`Remaining: $${Math.max(goal.targetAmount - deposited, 0).toFixed(2)}`);
                doc.text(`Progress: ${progress.toFixed(1)}%`);
                doc.text(`Number of Deposits: ${goal.deposits.length}`);
                doc.text(`Created: ${new Date(goal.createdAt).toLocaleDateString()}`);
                if (goal.deposits.length > 0) {
                    doc.moveDown(0.5);
                    doc.fontSize(11).font('Helvetica-Bold').text('Recent Deposits:');
                    doc.fontSize(9).font('Helvetica');
                    goal.deposits.slice(0, 5).forEach((deposit, i) => {
                        doc.text(`  ${i + 1}. $${deposit.amount.toFixed(2)} - ${new Date(deposit.date).toLocaleDateString()}`);
                    });
                    if (goal.deposits.length > 5) {
                        doc.text(`  ... and ${goal.deposits.length - 5} more deposits`);
                    }
                }
                doc.moveDown(1.5);
                if (doc.y > 650 && index < goals.length - 1) {
                    doc.addPage();
                }
            });
            doc.fontSize(8).font('Helvetica').text('This report is generated by Savings Goal Tracker - Pro Plan', 50, doc.page.height - 50, { align: 'center' });
            doc.end();
        });
    }
    async exportToCSV(userId, type) {
        const planLimits = await this.subscriptionsService.getPlanLimits(userId);
        if (!planLimits.hasExportFeature) {
            throw new common_1.ForbiddenException('Export to CSV is a PRO feature. Please upgrade to export your data.');
        }
        if (type === 'goals') {
            return this.exportGoalsToCSV(userId);
        }
        else {
            return this.exportDepositsToCSV(userId);
        }
    }
    async exportGoalsToCSV(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: true,
            },
            orderBy: { createdAt: 'desc' },
        });
        const data = goals.map(goal => {
            const totalDeposited = goal.deposits.reduce((sum, d) => sum + d.amount, 0);
            const remaining = Math.max(goal.targetAmount - totalDeposited, 0);
            const progress = Math.min((totalDeposited / goal.targetAmount) * 100, 100);
            return {
                name: goal.name,
                description: goal.description || '',
                category: goal.category || '',
                targetAmount: goal.targetAmount,
                totalDeposited: Math.round(totalDeposited * 100) / 100,
                remainingAmount: Math.round(remaining * 100) / 100,
                progressPercentage: Math.round(progress * 100) / 100,
                depositsCount: goal.deposits.length,
                createdAt: new Date(goal.createdAt).toISOString(),
                isCompleted: progress >= 100 ? 'Yes' : 'No',
            };
        });
        const fields = [
            'name',
            'description',
            'category',
            'targetAmount',
            'totalDeposited',
            'remainingAmount',
            'progressPercentage',
            'depositsCount',
            'createdAt',
            'isCompleted',
        ];
        const parser = new json2csv_1.Parser({ fields });
        const csv = parser.parse(data);
        const filename = `goals-${new Date().toISOString().split('T')[0]}.csv`;
        return { csv, filename };
    }
    async exportDepositsToCSV(userId) {
        const goals = await this.prisma.goal.findMany({
            where: { userId },
            include: {
                deposits: {
                    orderBy: { date: 'desc' },
                },
            },
        });
        const data = goals.flatMap(goal => goal.deposits.map(deposit => ({
            goalName: goal.name,
            goalCategory: goal.category || '',
            amount: deposit.amount,
            date: new Date(deposit.date).toISOString().split('T')[0],
            createdAt: new Date(deposit.createdAt).toISOString(),
        })));
        const fields = ['goalName', 'goalCategory', 'amount', 'date', 'createdAt'];
        const parser = new json2csv_1.Parser({ fields });
        const csv = parser.parse(data);
        const filename = `deposits-${new Date().toISOString().split('T')[0]}.csv`;
        return { csv, filename };
    }
};
exports.ExportService = ExportService;
exports.ExportService = ExportService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        subscriptions_service_1.SubscriptionsService])
], ExportService);
//# sourceMappingURL=export.service.js.map