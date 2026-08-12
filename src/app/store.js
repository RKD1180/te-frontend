import { configureStore } from '@reduxjs/toolkit';
import { authApi } from '../features/auth/authApi';
import { dropsApi } from '../features/drops/dropsApi';
import { reservationsApi } from '../features/reservations/reservationsApi';
import { purchasesApi } from '../features/purchases/purchasesApi';
import uiReducer from '../features/ui/uiSlice';

export const store = configureStore({
  reducer: {
    [authApi.reducerPath]: authApi.reducer,
    [dropsApi.reducerPath]: dropsApi.reducer,
    [reservationsApi.reducerPath]: reservationsApi.reducer,
    [purchasesApi.reducerPath]: purchasesApi.reducer,
    ui: uiReducer,
  },
  middleware: (getDefault) =>
    getDefault()
      .concat(authApi.middleware)
      .concat(dropsApi.middleware)
      .concat(reservationsApi.middleware)
      .concat(purchasesApi.middleware),
});

export default store;
