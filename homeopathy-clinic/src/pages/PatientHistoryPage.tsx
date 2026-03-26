import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Divider,
  Chip,
  Grid as MuiGrid,
  Card,
  CardContent,
  Avatar,
  TextField,
  InputAdornment,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import {
  Search,
  Phone,
  Email,
  CalendarToday,
  Person,
  History,
  Visibility,
  AccessTime,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../redux/store';
import { setPatients } from '../redux/slices/patientSlice';
import { setAppointments } from '../redux/slices/appointmentSlice';
import type { Appointment } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Notification from '../components/common/Notification';


const PatientHistoryPage: React.FC = () => {
  const dispatch = useDispatch();
  const { patients, loading } = useSelector((state: RootState) => state.patients);
  const { appointments } = useSelector((state: RootState) => state.appointments);
  const [services, setServices] = useState<Array<{id: string; name: string; description: string}>>([]);
  
  const [selectedPatient, setSelectedPatient] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  // Load patients and appointments on component mount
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

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.contactNumber.includes(searchTerm)
  );

  const selectedPatientData = selectedPatient ? patients.find(p => p.id === selectedPatient) : null;
  const selectedPatientAppointments = selectedPatient 
    ? appointments.filter(appointment => appointment.patientId === selectedPatient)
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'ongoing':
        return 'warning';
      case 'scheduled':
        return 'info';
      default:
        return 'default';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const handleViewAppointmentDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDetailDialog(true);
  };

  const isUpcoming = (date: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) >= today;
  };

  if (loading) {
    return <LoadingSpinner message="Loading patient data..." />;
  }

  return (
    <Box sx={{ display: 'flex', height: '100vh', bgcolor: '#f5f5f5' }}>
      {/* Sidebar - Patient List */}
      <Paper
        sx={{
          width: 380,
          height: '100%',
          borderRadius: 0,
          display: 'flex',
          flexDirection: 'column',
        }}
        elevation={1}
      >
        {/* Header */}
        <Box sx={{ p: 3, borderBottom: '1px solid #e0e0e0' }}>
          <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
            Patient History
          </Typography>
          <TextField
            fullWidth
            size="small"
            placeholder="Search patients..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Patient List */}
        <List sx={{ flex: 1, overflow: 'auto', py: 0 }}>
          {filteredPatients.map((patient, index) => (
            <React.Fragment key={patient.id}>
              <ListItem disablePadding>
                <ListItemButton
                  selected={selectedPatient === patient.id}
                  onClick={() => setSelectedPatient(patient.id)}
                  sx={{
                    '&.Mui-selected': {
                      bgcolor: 'primary.main',
                      color: 'white',
                      '& .MuiListItemText-secondary': {
                        color: 'rgba(255, 255, 255, 0.7)',
                      },
                    },
                  }}
                >
                  <ListItemText
                    primary={
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <Avatar sx={{ width: 40, height: 40 }}>
                          <Person />
                        </Avatar>
                        <Box>
                          <Typography variant="subtitle1" fontWeight="bold">
                            {patient.name}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {patient.contactNumber}
                          </Typography>
                        </Box>
                      </Box>
                    }
                    secondary={
                      <Box sx={{ mt: 1, display: 'flex', gap: 1, alignItems: 'center' }}>
                        <Typography variant="caption">
                          Last visit: {selectedPatientAppointments.length > 0 
                            ? formatDate(selectedPatientAppointments[0].date)
                            : 'No visits yet'
                          }
                        </Typography>
                        <Chip
                          label={`${selectedPatientAppointments.length} visits`}
                          size="small"
                          variant="outlined"
                        />
                      </Box>
                    }
                  />
                </ListItemButton>
              </ListItem>
              {index < filteredPatients.length - 1 && <Divider />}
            </React.Fragment>
          ))}
        </List>
      </Paper>

      {/* Main Content - Patient Details */}
      <Box sx={{ flex: 1, overflow: 'auto' }}>
        {selectedPatientData ? (
          <Box sx={{ p: 3 }}>
            {/* Patient Basic Info */}
            <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 3, mb: 3 }}>
                <Avatar sx={{ width: 64, height: 64, bgcolor: 'primary.main' }}>
                  <Person sx={{ fontSize: 32 }} />
                </Avatar>
                <Box sx={{ flex: 1 }}>
                  <Typography variant="h4" fontWeight="bold" color="primary">
                    {selectedPatientData.name}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 3, mt: 1 }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Phone color="action" fontSize="small" />
                      <Typography variant="body2">{selectedPatientData.contactNumber}</Typography>
                    </Box>
                    {selectedPatientData.email && (
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Email color="action" fontSize="small" />
                        <Typography variant="body2">{selectedPatientData.email}</Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>

              <MuiGrid container spacing={2}>
                <MuiGrid size={{ xs: 6, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Age
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedPatientData.age} years
                  </Typography>
                </MuiGrid>
                <MuiGrid size={{ xs: 6, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Gender
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedPatientData.gender}
                  </Typography>
                </MuiGrid>
                <MuiGrid size={{ xs: 6, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Blood Group
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedPatientData.bloodGroup}
                  </Typography>
                </MuiGrid>
                <MuiGrid size={{ xs: 6, md: 3 }}>
                  <Typography variant="body2" color="text.secondary">
                    Emergency Contact
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedPatientData.alternateNumber || 'N/A'}
                  </Typography>
                </MuiGrid>
                <MuiGrid size={{ xs: 12 }}>
                  <Typography variant="body2" color="text.secondary">
                    Address
                  </Typography>
                  <Typography variant="body1" fontWeight="bold">
                    {selectedPatientData.address}, {selectedPatientData.city}, {selectedPatientData.state} - {selectedPatientData.pinCode}
                  </Typography>
                </MuiGrid>
              </MuiGrid>
            </Paper>

            {/* Services */}
            {selectedPatientData.services && selectedPatientData.services.length > 0 && (
              <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
                <Typography variant="h6" fontWeight="bold" color="primary" gutterBottom>
                  Selected Services
                </Typography>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {selectedPatientData.services.map((serviceId) => {
                    const service = services.find(s => s.id === serviceId);
                    return (
                      <Chip
                        key={serviceId}
                        label={service?.name || serviceId}
                        color="primary"
                        variant="outlined"
                        size="medium"
                      />
                    );
                  })}
                </Box>
              </Paper>
            )}

            {/* Disease Description */}
            {selectedPatientData.diseaseDescription && (
              <Paper sx={{ p: 3, mb: 3 }} elevation={2}>
                <Typography variant="h6" fontWeight="bold" color="primary" gutterBottom>
                  Disease Description
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {selectedPatientData.diseaseDescription}
                </Typography>
              </Paper>
            )}

            {/* Medical History - Appointments */}
            <Typography variant="h5" fontWeight="bold" color="primary" gutterBottom>
              Medical History (Appointments)
            </Typography>

            {selectedPatientAppointments.length === 0 ? (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="h6" color="text.secondary" gutterBottom>
                  No appointments found for this patient
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Book an appointment to see the patient's medical history
                </Typography>
              </Paper>
            ) : (
              selectedPatientAppointments.map((appointment) => (
                <Card key={appointment.id} sx={{ mb: 2 }} elevation={2}>
                  <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                      <Box>
                        <Typography variant="h6" fontWeight="bold" color="primary">
                          Appointment - {formatDate(appointment.date)}
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, mt: 1 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <CalendarToday fontSize="small" color="action" />
                            <Typography variant="body2">{formatDate(appointment.date)}</Typography>
                          </Box>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <AccessTime fontSize="small" color="action" />
                            <Typography variant="body2">{appointment.timeSlot}</Typography>
                          </Box>
                        </Box>
                      </Box>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                        {isUpcoming(appointment.date) && appointment.status === 'scheduled' && (
                          <Chip label="Upcoming" size="small" color="primary" />
                        )}
                        <IconButton
                          size="small"
                          onClick={() => handleViewAppointmentDetails(appointment)}
                          title="View Details"
                        >
                          <Visibility />
                        </IconButton>
                      </Box>
                    </Box>

                    <MuiGrid container spacing={2}>
                      {appointment.notes && (
                        <MuiGrid size={{ xs: 12 }}>
                          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                            Consultation Notes
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {appointment.notes}
                          </Typography>
                        </MuiGrid>
                      )}

                      {appointment.services && appointment.services.length > 0 && (
                        <MuiGrid size={{ xs: 12 }}>
                          <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                            Services
                          </Typography>
                          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                            {appointment.services.map((serviceId) => {
                              const service = services.find(s => s.id === serviceId);
                              return (
                                <Chip
                                  key={serviceId}
                                  label={service?.name || serviceId}
                                  size="small"
                                  color="primary"
                                  variant="outlined"
                                />
                              );
                            })}
                          </Box>
                        </MuiGrid>
                      )}

                      <MuiGrid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                          Booked On
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          {formatDateTime(appointment.createdAt)}
                        </Typography>
                      </MuiGrid>

                      <MuiGrid size={{ xs: 12, md: 6 }}>
                        <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                          Status
                        </Typography>
                        <Chip
                          label={appointment.status}
                          color={getStatusColor(appointment.status)}
                          size="small"
                        />
                      </MuiGrid>
                    </MuiGrid>
                  </CardContent>
                </Card>
              ))
            )}
          </Box>
        ) : (
          <Box
            sx={{
              height: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'column',
              gap: 2,
            }}
          >
            <History sx={{ fontSize: 64, color: 'text.secondary' }} />
            <Typography variant="h6" color="text.secondary">
              Select a patient to view their medical history
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Choose from the patient list on the left to see detailed information
            </Typography>
          </Box>
        )}
      </Box>

      {/* Appointment Details Dialog */}
      <Dialog open={detailDialog} onClose={() => setDetailDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          {selectedAppointment && (
            <Box sx={{ mt: 2 }}>
              <Typography variant="body2" color="text.secondary">
                Appointment Date
              </Typography>
              <Typography variant="body1" fontWeight="bold" sx={{ mb: 2 }}>
                {formatDate(selectedAppointment.date)}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                Time Slot
              </Typography>
              <Typography variant="body1" fontWeight="bold" sx={{ mb: 2 }}>
                {selectedAppointment.timeSlot}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                Status
              </Typography>
              <Chip
                label={selectedAppointment.status}
                size="small"
                color={getStatusColor(selectedAppointment.status)}
                sx={{ mb: 2 }}
              />
              
              <Typography variant="body2" color="text.secondary">
                Booked On
              </Typography>
              <Typography variant="body1" sx={{ mb: 2 }}>
                {formatDateTime(selectedAppointment.createdAt)}
              </Typography>
              
              <Typography variant="body2" color="text.secondary">
                Notes
              </Typography>
              <Typography variant="body1">
                {selectedAppointment.notes || 'No notes added'}
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog(false)}>Close</Button>
        </DialogActions>
      </Dialog>

      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
    </Box>
  );
};

export default PatientHistoryPage;
