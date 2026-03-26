import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../redux/store';
import { addAppointment, updateTimeSlotAvailability, setAppointments } from '../redux/slices/appointmentSlice';
import { setPatients } from '../redux/slices/patientSlice';
import type { Appointment } from '../types';
import Notification from '../components/common/Notification';
import LoadingSpinner from '../components/common/LoadingSpinner';

const AppointmentBookingPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { patients } = useSelector((state: RootState) => state.patients);
  const { availableTimeSlots, loading } = useSelector((state: RootState) => state.appointments);
  
  const [selectedDate, setSelectedDate] = useState<Dayjs | null>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<string>('');
  const [selectedPatient, setSelectedPatient] = useState<string>('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [services, setServices] = useState<Array<{id: string; name: string; description: string}>>([]);
  const [confirmationDialog, setConfirmationDialog] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  // Load patients, appointments, and services from localStorage on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load services
        const { serviceService } = await import('../services/api');
        const servicesData = await serviceService.getServices();
        setServices(servicesData);

        // Load patients
        const { patientService } = await import('../services/api');
        const patientsData = await patientService.getPatients();
        
        // Replace Redux store with patients from localStorage
        dispatch(setPatients(patientsData));

        // Load appointments
        const { appointmentService } = await import('../services/api');
        const appointmentsData = await appointmentService.getAppointments();
        
        // Replace Redux store with appointments from localStorage
        dispatch(setAppointments(appointmentsData));
      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, [dispatch]);

  const handleDateChange = (date: Dayjs | null) => {
    setSelectedDate(date);
    setSelectedTimeSlot('');
  };

  const handleTimeSlotSelect = (slotId: string) => {
    setSelectedTimeSlot(slotId);
  };

  const handleBookAppointment = () => {
    if (!selectedDate || !selectedTimeSlot || !selectedPatient) {
      setNotification({
        open: true,
        message: 'Please select patient, date, and time slot',
        severity: 'error',
      });
      return;
    }
    setConfirmationDialog(true);
  };

  const handleServiceChange = (event: any) => {
    setSelectedServices(event.target.value);
  };

  const confirmBooking = async () => {
    if (!selectedDate || !selectedTimeSlot || !selectedPatient) return;

    try {
      const appointment: Omit<Appointment, 'id' | 'createdAt' | 'updatedAt'> = {
        patientId: selectedPatient,
        date: selectedDate.format('YYYY-MM-DD'),
        timeSlot: selectedTimeSlot,
        status: 'scheduled',
        services: selectedServices.length > 0 ? selectedServices : undefined,
      };

      // Create appointment with proper ID and timestamps
      const newAppointment: Appointment = {
        ...appointment,
        id: Date.now().toString(),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };

      // Update Redux store
      dispatch(addAppointment(newAppointment));
      dispatch(updateTimeSlotAvailability({ timeSlotId: selectedTimeSlot, available: false }));

      // Also save to localStorage via API
      const { appointmentService } = await import('../services/api');
      await appointmentService.addAppointment(appointment);

      setNotification({
        open: true,
        message: 'Appointment booked successfully!',
        severity: 'success',
      });

      setConfirmationDialog(false);
      setSelectedDate(null);
      setSelectedTimeSlot('');
      setSelectedPatient('');

      setTimeout(() => {
        navigate('/patients');
      }, 2000);
    } catch (error) {
      console.error('Booking appointment error:', error);
      setNotification({
        open: true,
        message: 'Failed to book appointment. Please try again.',
        severity: 'error',
      });
    }
  };

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.salutation} ${patient.name}` : 'Unknown Patient';
  };

  if (loading) {
    return <LoadingSpinner message="Loading appointment data..." />;
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Book Appointment
        </Typography>

        <Grid container spacing={3}>
          {/* Patient Selection */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Select Patient
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Patient</InputLabel>
                <Select
                  value={selectedPatient}
                  label="Patient"
                  onChange={(e) => setSelectedPatient(e.target.value)}
                >
                  {patients.map((patient) => (
                    <MenuItem key={patient.id} value={patient.id}>
                      {patient.salutation} {patient.name} - {patient.contactNumber}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {selectedPatient && (
                <Box sx={{ mt: 2, p: 2, bgcolor: 'primary.50', borderRadius: 1 }}>
                  <Typography variant="body2" fontWeight="bold" color="primary">
                    Selected Patient: {getPatientName(selectedPatient)}
                  </Typography>
                </Box>
              )}
              {patients.length === 0 && (
                <Box sx={{ mt: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    No patients registered yet.
                  </Typography>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/register')}
                    sx={{ mt: 1 }}
                  >
                    Register New Patient
                  </Button>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Services Selection */}
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Select Services (Optional)
              </Typography>
              <FormControl fullWidth>
                <InputLabel>Services</InputLabel>
                <Select
                  multiple
                  value={selectedServices}
                  label="Services"
                  onChange={handleServiceChange}
                  renderValue={(selected) => (
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                      {selected.map((value) => {
                        const service = services.find(s => s.id === value);
                        return (
                          <Chip key={value} label={service?.name || value} size="small" />
                        );
                      })}
                    </Box>
                  )}
                >
                  {services.map((service) => (
                    <MenuItem key={service.id} value={service.id}>
                      {service.name}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
              {selectedServices.length > 0 && (
                <Box sx={{ mt: 2, p: 2, bgcolor: 'grey.50', borderRadius: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Selected Services: {selectedServices.map(serviceId => {
                      const service = services.find(s => s.id === serviceId);
                      return service?.name || serviceId;
                    }).join(', ')}
                  </Typography>
                </Box>
              )}
            </Paper>
          </Grid>

          {/* Date Selection */}
          <Grid size={{ xs: 12, md: 6 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Select Date
              </Typography>
              <DatePicker
                label="Appointment Date"
                value={selectedDate}
                onChange={handleDateChange}
                minDate={dayjs()}
                maxDate={dayjs().add(30, 'day')}
                slotProps={{
                  textField: {
                    fullWidth: true,
                    helperText: 'Select a date within the next 30 days',
                  },
                }}
              />
            </Paper>
          </Grid>

          {/* Time Slots */}
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Available Time Slots
              </Typography>
              {!selectedDate ? (
                <Typography variant="body2" color="text.secondary">
                  Please select a date first
                </Typography>
              ) : (
                <Grid container spacing={2}>
                  {availableTimeSlots.map((slot) => (
                    <Grid size={{ xs: 12, sm: 6, md: 4, lg: 3 }} key={slot.id}>
                      <Card
                        sx={{
                          cursor: 'pointer',
                          border: selectedTimeSlot === slot.id ? 2 : 1,
                          borderColor: selectedTimeSlot === slot.id ? 'primary.main' : 'grey.300',
                          backgroundColor: !slot.available ? 'grey.100' : 'white',
                          opacity: !slot.available ? 0.6 : 1,
                          '&:hover': {
                            boxShadow: slot.available ? 2 : 0,
                          },
                        }}
                        onClick={() => slot.available && handleTimeSlotSelect(slot.id)}
                      >
                        <CardContent sx={{ p: 2, textAlign: 'center' }}>
                          <Typography variant="body2" fontWeight="bold">
                            {slot.time}
                          </Typography>
                          <Chip
                            label={slot.available ? 'Available' : 'Booked'}
                            size="small"
                            color={slot.available ? 'success' : 'default'}
                            sx={{ mt: 1 }}
                          />
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              )}
            </Paper>
          </Grid>

          {/* Booking Summary */}
          <Grid size={{ xs: 12 }}>
            <Paper sx={{ p: 3 }}>
              <Typography variant="h6" gutterBottom>
                Appointment Summary
              </Typography>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Patient
                  </Typography>
                  <Typography variant="body1">
                    {selectedPatient ? getPatientName(selectedPatient) : 'Not selected'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Date
                  </Typography>
                  <Typography variant="body1">
                    {selectedDate ? selectedDate.format('DD MMMM YYYY') : 'Not selected'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Time Slot
                  </Typography>
                  <Typography variant="body1">
                    {selectedTimeSlot
                      ? availableTimeSlots.find(s => s.id === selectedTimeSlot)?.time
                      : 'Not selected'}
                  </Typography>
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Services
                  </Typography>
                  <Typography variant="body1">
                    {selectedServices.length > 0 
                      ? selectedServices.map(serviceId => {
                          const service = services.find(s => s.id === serviceId);
                          return service?.name || serviceId;
                        }).join(', ')
                      : 'No services selected'
                    }
                  </Typography>
                </Grid>
              </Grid>
              <Box sx={{ mt: 3, display: 'flex', justifyContent: 'flex-end' }}>
                <Button
                  variant="contained"
                  size="large"
                  onClick={handleBookAppointment}
                  disabled={!selectedPatient || !selectedDate || !selectedTimeSlot}
                >
                  Book Appointment
                </Button>
              </Box>
            </Paper>
          </Grid>
        </Grid>

        {/* Confirmation Dialog */}
        <Dialog open={confirmationDialog} onClose={() => setConfirmationDialog(false)}>
          <DialogTitle>Confirm Appointment Booking</DialogTitle>
          <DialogContent>
            <Typography>
              Please confirm the following appointment details:
            </Typography>
            <Box sx={{ mt: 2 }}>
              <Typography><strong>Patient:</strong> {getPatientName(selectedPatient)}</Typography>
              <Typography><strong>Date:</strong> {selectedDate?.format('DD MMMM YYYY')}</Typography>
              <Typography><strong>Time:</strong> {availableTimeSlots.find(s => s.id === selectedTimeSlot)?.time}</Typography>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmationDialog(false)}>Cancel</Button>
            <Button onClick={confirmBooking} variant="contained">Confirm Booking</Button>
          </DialogActions>
        </Dialog>

        <Notification
          open={notification.open}
          message={notification.message}
          severity={notification.severity}
          onClose={() => setNotification({ ...notification, open: false })}
        />
      </Box>
    </LocalizationProvider>
  );
};

export default AppointmentBookingPage;
