import { apiSlice } from './apiSlice';
import { Deposit } from './goalsApi';

export interface CreateDepositDto {
  amount: number;
  date: string;
  goalId: string;
}

export interface UpdateDepositDto {
  amount?: number;
  date?: string;
}

export interface DepositStats {
  goalId: string;
  totalDeposits: number;
  totalAmount: number;
  averageDeposit: number;
  lastDeposit: Deposit | null;
  firstDeposit: Deposit | null;
}

export const depositsApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Get all deposits (optionally filtered by goalId)
    getDeposits: builder.query<Deposit[], string | undefined>({
      query: (goalId) => (goalId ? `/deposits?goalId=${goalId}` : '/deposits'),
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Deposit' as const, id })),
              { type: 'Deposit', id: 'LIST' },
            ]
          : [{ type: 'Deposit', id: 'LIST' }],
    }),

    // Get deposits for a specific goal
    getGoalDeposits: builder.query<Deposit[], string>({
      query: (goalId) => `/deposits/goal/${goalId}`,
      providesTags: (result, error, goalId) => [
        { type: 'Deposit', id: 'LIST' },
        { type: 'Goal', id: goalId },
      ],
    }),

    // Get a single deposit
    getDeposit: builder.query<Deposit, string>({
      query: (id) => `/deposits/${id}`,
      providesTags: (result, error, id) => [{ type: 'Deposit', id }],
    }),

    // Create a deposit
    createDeposit: builder.mutation<Deposit, CreateDepositDto>({
      query: (deposit) => ({
        url: '/deposits',
        method: 'POST',
        body: deposit,
      }),
      invalidatesTags: (result, error, { goalId }) => [
        { type: 'Deposit', id: 'LIST' },
        { type: 'Goal', id: goalId },
        { type: 'Goal', id: 'LIST' },
      ],
    }),

    // Update a deposit
    updateDeposit: builder.mutation<
      Deposit,
      { id: string; data: UpdateDepositDto }
    >({
      query: ({ id, data }) => ({
        url: `/deposits/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [
        { type: 'Deposit', id },
        { type: 'Deposit', id: 'LIST' },
        { type: 'Goal', id: result?.goalId },
        { type: 'Goal', id: 'LIST' },
      ],
    }),

    // Delete a deposit
    deleteDeposit: builder.mutation<void, { id: string; goalId: string }>({
      query: ({ id }) => ({
        url: `/deposits/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: (result, error, { goalId }) => [
        { type: 'Deposit', id: 'LIST' },
        { type: 'Goal', id: goalId },
        { type: 'Goal', id: 'LIST' },
      ],
    }),

    // Get deposit stats for a goal
    getDepositStats: builder.query<DepositStats, string>({
      query: (goalId) => `/deposits/goal/${goalId}/stats`,
      providesTags: (result, error, goalId) => [{ type: 'Goal', id: goalId }],
    }),
  }),
});

export const {
  useGetDepositsQuery,
  useGetGoalDepositsQuery,
  useGetDepositQuery,
  useCreateDepositMutation,
  useUpdateDepositMutation,
  useDeleteDepositMutation,
  useGetDepositStatsQuery,
} = depositsApi;

