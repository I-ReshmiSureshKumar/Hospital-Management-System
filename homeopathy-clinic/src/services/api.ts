import type { Patient, Appointment, Service } from '../types';

export const patientService = {
  async getPatients(): Promise<Patient[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const patients: Patient[] = JSON.parse(localStorage.getItem('patients') || '[]');
        resolve(patients);
      }, 500);
    });
  },

  async addPatient(patient: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'>): Promise<Patient> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newPatient = {
          ...patient,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Patient;
        
        const patients = JSON.parse(localStorage.getItem('patients') || '[]');
        patients.push(newPatient);
        localStorage.setItem('patients', JSON.stringify(patients));
        
        resolve(newPatient);
      }, 500);
    });
  },

  async updatePatient(id: string, patient: Partial<Patient>): Promise<Patient> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const patients = JSON.parse(localStorage.getItem('patients') || '[]');
        const index = patients.findIndex((p: Patient) => p.id === id);
        
        if (index === -1) {
          reject(new Error('Patient not found'));
          return;
        }
        
        patients[index] = {
          ...patients[index],
          ...patient,
          updatedAt: new Date().toISOString(),
        };
        
        localStorage.setItem('patients', JSON.stringify(patients));
        resolve(patients[index]);
      }, 500);
    });
  },

  async deletePatient(id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const patients = JSON.parse(localStorage.getItem('patients') || '[]');
        const filteredPatients = patients.filter((p: Patient) => p.id !== id);
        
        if (patients.length === filteredPatients.length) {
          reject(new Error('Patient not found'));
          return;
        }
        
        localStorage.setItem('patients', JSON.stringify(filteredPatients));
        resolve();
      }, 500);
    });
  },
};

export const appointmentService = {
  async getAppointments(): Promise<Appointment[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const appointments: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]');
        resolve(appointments);
      }, 500);
    });
  },

  async addAppointment(appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'>): Promise<Appointment> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newAppointment = {
          ...appointment,
          id: Date.now().toString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        } as Appointment;
        
        const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        appointments.push(newAppointment);
        localStorage.setItem('appointments', JSON.stringify(appointments));
        
        resolve(newAppointment);
      }, 500);
    });
  },

  async updateAppointment(id: string, appointment: Partial<Appointment>): Promise<Appointment> {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const appointments = JSON.parse(localStorage.getItem('appointments') || '[]');
        const index = appointments.findIndex((a: Appointment) => a.id === id);
        
        if (index === -1) {
          reject(new Error('Appointment not found'));
          return;
        }
        
        appointments[index] = {
          ...appointments[index],
          ...appointment,
          updatedAt: new Date().toISOString(),
        };
        
        localStorage.setItem('appointments', JSON.stringify(appointments));
        resolve(appointments[index]);
      }, 500);
    });
  },
};

export const serviceService = {
  async getServices(): Promise<Service[]> {
    return new Promise((resolve) => {
      setTimeout(() => {
        const services: Service[] = [
          {
            id: '1',
            name: 'Pranic Healing',
            description: 'Pranic Healing is a non-touch energy healing system that works on the body’s energy field (aura) to promote physical and emotional well-being. It focuses on cleansing and energizing the body’s energy centers (chakras) to accelerate the natural healing process. This therapy is gentle, safe, and can help reduce stress, improve mental clarity, and support recovery from various ailments.',
            icon: '🏥',
          },
          {
            id: '2',
            name: 'Naturopathy',
            description: 'Naturopathy is a holistic healing approach that uses natural therapies like diet, herbs, yoga, and lifestyle changes to restore health.',
            icon: '💇',
          },
          {
            id: '3',
            name: 'Homeopathy',
            description: 'Homeopathy is a gentle and holistic system of medicine based on the principle of “like cures like.”',
            icon: '🩺',
          },
          {
            id: '4',
            name: 'PhysioTherapy',
            description: 'Physiotherapy is a rehabilitative treatment that helps restore movement and function through exercises, manual therapy, and modalities.',
            icon: '♀️',
          }
        ];
        resolve(services);
      }, 300);
    });
  },
};
