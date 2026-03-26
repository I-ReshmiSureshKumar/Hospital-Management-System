import { configureStore } from '@reduxjs/toolkit';
import patientSlice from './slices/patientSlice';
import appointmentSlice from './slices/appointmentSlice';

export const store = configureStore({
  reducer: {
    patients: patientSlice,
    appointments: appointmentSlice,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
    }),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
