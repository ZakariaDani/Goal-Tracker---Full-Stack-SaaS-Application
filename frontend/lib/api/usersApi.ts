import { apiSlice } from './apiSlice';

export interface User {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  role: string;
  plan: string;
  emailVerified: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UpdatePlanDto {
  plan: string;
}

export const usersApi = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    // Update user plan
    updatePlan: builder.mutation<{ message: string; user: User }, UpdatePlanDto>({
      query: (data) => ({
        url: '/users/update-plan',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [{ type: 'User', id: 'CURRENT' }],
    }),

    // Get current user
    getCurrentUser: builder.query<User, void>({
      query: () => '/auth/me',
      providesTags: [{ type: 'User', id: 'CURRENT' }],
    }),
  }),
});

export const {
  useUpdatePlanMutation,
  useGetCurrentUserQuery,
} = usersApi;