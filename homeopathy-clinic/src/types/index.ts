export interface Patient {
  id: string;
  salutation: string;
  name: string;
  gender: 'male' | 'female' | 'other';
  dateOfBirth?: string;
  age: number;
  aadhaarNumber?: string;
  address: string;
  addressLine2?: string;
  landmark?: string;
  city: string;
  state: string;
  pinCode: string;
  contactNumber: string;
  alternateNumber?: string;
  email?: string;
  bloodGroup?: string;
  diseaseDescription?: string;
  services?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface Appointment {
  id: string;
  patientId: string;
  date: string;
  timeSlot: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  notes?: string;
  services?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface TimeSlot {
  id: string;
  time: string;
  available: boolean;
}

export interface Service {
  id: string;
  name: string;
  description: string;
  icon: string;
}

export interface FormErrors {
  [key: string]: string;
}

export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
}
