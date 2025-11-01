import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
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
    getUserStats(): Promise<{
        total: number;
        admins: number;
        users: number;
    }>;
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
    updatePlan(user: any, body: {
        plan: string;
    }): Promise<{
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
