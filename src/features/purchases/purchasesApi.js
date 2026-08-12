import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react';

const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api';

const baseQuery = fetchBaseQuery({
  baseUrl: BASE_URL,
  prepareHeaders: (headers) => {
    const token = localStorage.getItem('token');
    if (token) {
      headers.set('authorization', `Bearer ${token}`);
    }
    return headers;
  },
});

const baseQueryWithReauth = async (args, api, extraOptions) => {
  const result = await baseQuery(args, api, extraOptions);

  if (result.error && result.error.status === 401) {
    localStorage.removeItem('currentUser');
    localStorage.removeItem('token');
    window.location.href = '/login';
  }

  return result;
};

export const purchasesApi = createApi({
  reducerPath: 'purchasesApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Purchase'],
  endpoints: (builder) => ({
    purchase: builder.mutation({
      query: ({ reservationId, userId }) => ({
        url: '/purchase',
        method: 'POST',
        body: { reservationId, userId },
      }),
      invalidatesTags: (result, error, { reservationId }) => [
        { type: 'Reservation', id: reservationId },
        { type: 'Drop', id: 'LIST' },
      ],
    }),
  }),
});

export const { usePurchaseMutation } = purchasesApi;
