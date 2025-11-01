import { apiSlice } from './apiSlice';

export interface Goal {
  id: string;
  name: string;
  targetAmount: number;
  description?: string;
  category?: string;
  currency?: string;
  createdAt: string;
  updatedAt: string;
  deposits?: Deposit[];
  totalDeposited?: number;
  remainingAmount?: number;
  progressPercentage?: number;
}

export interface Deposit {
  id: string;
  amount: number;
  date: string;
  goalId: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGoalDto {
  name: string;
  targetAmount: number;
  description?: string;
  category?: string;
  currency?: string;
}

export interface UpdateGoalDto {
  name?: string;
  targetAmount?: number;
  description?: string;
  category?: string;
  currency?: string;
}

export interface GoalStats {
  goalId: string;
  targetAmount: number;
  totalDeposited: number;
  remainingAmount: number;
  progressPercentage: number;
  depositsCount: number;
  isCompleted: boolean;
}

export interface AllStats {
  totalGoals: number;
  completedGoals: number;
  activeGoals: number;
  totalTarget: number;
  totalDeposited: number;
  totalRemaining: number;
  overallProgress: number;
}

export const goalsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all goals
    getGoals: builder.query<Goal[], void>({
      query: () => '/goals',
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Goal' as const, id })),
              { type: 'Goal', id: 'LIST' },
            ]
          : [{ type: 'Goal', id: 'LIST' }],
    }),

    // Get a single goal
    getGoal: builder.query<Goal, string>({
      query: (id) => `/goals/${id}`,
      providesTags: (result, error, id) => [{ type: 'Goal', id }],
    }),

    // Create a goal
    createGoal: builder.mutation<Goal, CreateGoalDto>({
      query: (goal) => ({
        url: '/goals',
        method: 'POST',
        body: goal,
      }),
      invalidatesTags: [{ type: 'Goal', id: 'LIST' }],
    }),

    // Update a goal
    updateGoal: builder.mutation<Goal, { id: string; data: UpdateGoalDto }>({
      query: ({ id, data }) => ({
        url: `/goals/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Goal', id },
        { type: 'Goal', id: 'LIST' },
      ],
    }),

    // Delete a goal
    deleteGoal: builder.mutation<void, string>({
      query: (id) => ({
        url: `/goals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [{ type: 'Goal', id: 'LIST' }],
    }),

    // Get goal stats
    getGoalStats: builder.query<GoalStats, string>({
      query: (id) => `/goals/${id}/stats`,
      providesTags: (result, error, id) => [{ type: 'Goal', id }],
    }),

    // Get all stats
    getAllStats: builder.query<AllStats, void>({
      query: () => '/goals/stats',
      providesTags: [{ type: 'Goal', id: 'LIST' }],
    }),
  }),
});

export const {
  useGetGoalsQuery,
  useGetGoalQuery,
  useCreateGoalMutation,
  useUpdateGoalMutation,
  useDeleteGoalMutation,
  useGetGoalStatsQuery,
  useGetAllStatsQuery,
} = goalsApi;

