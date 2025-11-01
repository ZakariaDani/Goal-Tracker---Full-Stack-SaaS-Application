import { GoalsService } from './goals.service';
import { CreateGoalDto } from './dto/create-goal.dto';
import { UpdateGoalDto } from './dto/update-goal.dto';
export declare class GoalsController {
    private readonly goalsService;
    constructor(goalsService: GoalsService);
    create(createGoalDto: CreateGoalDto, user: any): Promise<import("./dto/goal-response.dto").GoalResponseDto>;
    getTemplates(user: any): Promise<import("./dto/goal-template.dto").GoalTemplate[]>;
    findAll(user: any): Promise<import("./dto/goal-response.dto").GoalResponseDto[]>;
    getAllStats(user: any): Promise<{
        totalGoals: number;
        completedGoals: number;
        activeGoals: number;
        totalTarget: number;
        totalDeposited: number;
        totalRemaining: number;
        overallProgress: number;
    }>;
    findOne(id: string, user: any): Promise<import("./dto/goal-response.dto").GoalResponseDto>;
    getStats(id: string, user: any): Promise<{
        goalId: string;
        targetAmount: number;
        totalDeposited: number;
        remainingAmount: number;
        progressPercentage: number;
        depositsCount: number;
        isCompleted: boolean;
    }>;
    update(id: string, updateGoalDto: UpdateGoalDto, user: any): Promise<import("./dto/goal-response.dto").GoalResponseDto>;
    remove(id: string, user: any): Promise<void>;
}
