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

export const dropsApi = createApi({
  reducerPath: 'dropsApi',
  baseQuery: baseQueryWithReauth,
  tagTypes: ['Drop'],
  endpoints: (builder) => ({
    getDrops: builder.query({
      query: () => '/drops',
      transformResponse: (response) => response.data,
      providesTags: (result) =>
        result
          ? [
              ...result.map(({ id }) => ({ type: 'Drop', id })),
              { type: 'Drop', id: 'LIST' },
            ]
          : [{ type: 'Drop', id: 'LIST' }],
    }),
    getDropById: builder.query({
      query: (id) => `/drops/${id}`,
      transformResponse: (response) => response.data,
      providesTags: (result, error, id) => [{ type: 'Drop', id }],
    }),
    createDrop: builder.mutation({
      query: (body) => ({
        url: '/drops',
        method: 'POST',
        body,
      }),
      invalidatesTags: [{ type: 'Drop', id: 'LIST' }],
    }),
  }),
});

export const { useGetDropsQuery, useGetDropByIdQuery, useCreateDropMutation } = dropsApi;
