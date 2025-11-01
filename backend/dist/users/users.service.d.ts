import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: string;
        _count: {
            goals: number;
        };
    }[]>;
    findOne(id: string): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: string;
        goals: {
            name: string;
            targetAmount: number;
            id: string;
            createdAt: Date;
        }[];
    }>;
    update(id: string, updateUserDto: UpdateUserDto): Promise<{
        id: string;
        createdAt: Date;
        updatedAt: Date;
        email: string;
        firstName: string | null;
        lastName: string | null;
        role: string;
    }>;
    remove(id: string): Promise<{
        message: string;
    }>;
    getUserStats(): Promise<{
        total: number;
        admins: number;
        users: number;
    }>;
    updatePlan(userId: string, plan: string): Promise<{
        message: string;
        user: {
            id: string;
            updatedAt: Date;
            email: string;
            firstName: string | null;
            lastName: string | null;
            role: string;
            plan: string;
        };
    }>;
}
