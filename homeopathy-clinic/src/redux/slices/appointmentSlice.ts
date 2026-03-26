import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { Appointment, TimeSlot } from '../../types';

interface AppointmentState {
  appointments: Appointment[];
  availableTimeSlots: TimeSlot[];
  loading: boolean;
  error: string | null;
}

const generateTimeSlots = (): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  const startHour = 9;
  const endHour = 17;
  
  for (let hour = startHour; hour < endHour; hour++) {
    slots.push({
      id: `${hour}:00`,
      time: `${hour}:00 - ${hour + 1}:00`,
      available: true,
    });
  }
  
  return slots;
};

const initialState: AppointmentState = {
  appointments: [],
  availableTimeSlots: generateTimeSlots(),
  loading: false,
  error: null,
};

const appointmentSlice = createSlice({
  name: 'appointments',
  initialState,
  reducers: {
    setAppointments: (state, action: PayloadAction<Appointment[]>) => {
      state.appointments = action.payload;
    },
    addAppointment: (state, action: PayloadAction<Appointment>) => {
      state.appointments.push(action.payload);
    },
    updateAppointment: (state, action: PayloadAction<Appointment>) => {
      const index = state.appointments.findIndex(a => a.id === action.payload.id);
      if (index !== -1) {
        state.appointments[index] = action.payload;
      }
    },
    cancelAppointment: (state, action: PayloadAction<string>) => {
      const appointment = state.appointments.find(a => a.id === action.payload);
      if (appointment) {
        appointment.status = 'cancelled';
      }
    },
    updateTimeSlotAvailability: (state, action: PayloadAction<{ timeSlotId: string; available: boolean }>) => {
      const slot = state.availableTimeSlots.find(s => s.id === action.payload.timeSlotId);
      if (slot) {
        slot.available = action.payload.available;
      }
    },
    setLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },
    clearError: (state) => {
      state.error = null;
    },
  },
});

export const {
  setAppointments,
  addAppointment,
  updateAppointment,
  cancelAppointment,
  updateTimeSlotAvailability,
  setLoading,
  setError,
  clearError,
} = appointmentSlice.actions;

export default appointmentSlice.reducer;
