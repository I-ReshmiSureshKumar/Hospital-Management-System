import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
  Chip,
  Card,
  CardContent,
  Grid,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import {
  ArrowBack,
  CalendarToday,
  Person,
  Phone,
  Email,
  LocationOn,
  AccessTime,
  Visibility,
  Edit,
  MedicalInformation,
  NoteAdd,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../redux/store';
import { updateAppointment } from '../redux/slices/appointmentSlice';
import { setAppointments } from '../redux/slices/appointmentSlice';
import { setPatients, setCurrentPatient } from '../redux/slices/patientSlice';
import type { Patient, Appointment } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Notification from '../components/common/Notification';

const PatientAppointmentHistoryPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { patients, loading } = useSelector((state: RootState) => state.patients);
  const { appointments } = useSelector((state: RootState) => state.appointments);
  
  const [patient, setPatient] = useState<Patient | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [notesDialog, setNotesDialog] = useState(false);
  const [appointmentNotes, setAppointmentNotes] = useState('');
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  // Load patients and appointments on component mount
  useEffect(() => {
    const loadData = async () => {
      try {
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

  useEffect(() => {
    if (id && patients.length > 0) {
      const foundPatient = patients.find(p => p.id === id);
      if (foundPatient) {
        setPatient(foundPatient);
        dispatch(setCurrentPatient(foundPatient));
      } else {
        navigate('/patients');
      }
    }
  }, [id, patients, dispatch, navigate]);

  const patientAppointments = appointments.filter(
    appointment => appointment.patientId === id
  ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'primary';
      case 'completed': return 'success';
      case 'cancelled': return 'error';
      default: return 'default';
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

  const handleAddNotes = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setAppointmentNotes(appointment.notes || '');
    setNotesDialog(true);
  };

  const handleSaveNotes = async () => {
    if (selectedAppointment) {
      try {
        // Update Redux store
        dispatch(updateAppointment({
          ...selectedAppointment,
          notes: appointmentNotes,
          updatedAt: new Date().toISOString(),
        }));

        // Update localStorage
        const { appointmentService } = await import('../services/api');
        await appointmentService.updateAppointment(selectedAppointment.id, {
          notes: appointmentNotes,
        });

        setNotification({
          open: true,
          message: 'Appointment notes updated successfully',
          severity: 'success',
        });
        setNotesDialog(false);
        setSelectedAppointment(null);
        setAppointmentNotes('');
      } catch (error) {
        console.error('Error updating appointment notes:', error);
        setNotification({
          open: true,
          message: 'Failed to update appointment notes',
          severity: 'error',
        });
      }
    }
  };

  const getAppointmentStats = () => {
    const total = patientAppointments.length;
    const completed = patientAppointments.filter(a => a.status === 'completed').length;
    const scheduled = patientAppointments.filter(a => a.status === 'scheduled').length;
    const cancelled = patientAppointments.filter(a => a.status === 'cancelled').length;
    const upcoming = patientAppointments.filter(a => 
      a.status === 'scheduled' && new Date(a.date) >= new Date(new Date().setHours(0, 0, 0, 0))
    ).length;

    return { total, completed, scheduled, cancelled, upcoming };
  };

  if (loading || !patient) {
    return <LoadingSpinner message="Loading patient data..." />;
  }

  const stats = getAppointmentStats();

  return (
    <Box>
      {/* Header */}
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/patients')} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4">
          Patient Appointment History
        </Typography>
      </Box>

      {/* Patient Information Card */}
      <Card sx={{ mb: 3 }}>
        <CardContent>
          <Typography variant="h6" gutterBottom>
            Patient Information
          </Typography>
          <Grid container spacing={3}>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Person color="primary" sx={{ mr: 1 }} />
                <Typography variant="body1" fontWeight="bold">
                  {patient.salutation} {patient.name}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <Phone color="primary" sx={{ mr: 1 }} />
                <Typography variant="body2">
                  {patient.contactNumber}
                  {patient.alternateNumber && ` / ${patient.alternateNumber}`}
                </Typography>
              </Box>
              {patient.email && (
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Email color="primary" sx={{ mr: 1 }} />
                  <Typography variant="body2">
                    {patient.email}
                  </Typography>
                </Box>
              )}
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <LocationOn color="primary" sx={{ mr: 1 }} />
                <Typography variant="body2">
                  {patient.address}, {patient.city}, {patient.state} - {patient.pinCode}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                <CalendarToday color="primary" sx={{ mr: 1 }} />
                <Typography variant="body2">
                  Age: {patient.age} years | Gender: {patient.gender}
                </Typography>
              </Box>
              {patient.diseaseDescription && (
                <Box sx={{ display: 'flex', alignItems: 'flex-start', mb: 2 }}>
                  <MedicalInformation color="primary" sx={{ mr: 1, mt: 0.5 }} />
                  <Typography variant="body2" sx={{ flex: 1 }}>
                    <strong>Medical Notes:</strong> {patient.diseaseDescription}
                  </Typography>
                </Box>
              )}
            </Grid>
          </Grid>
          <Box sx={{ mt: 2, display: 'flex', gap: 2 }}>
            <Button
              variant="outlined"
              startIcon={<Edit />}
              onClick={() => navigate(`/patients/${patient.id}`)}
            >
              Edit Patient
            </Button>
            <Button
              variant="contained"
              startIcon={<CalendarToday />}
              onClick={() => navigate('/book-appointment')}
            >
              Book New Appointment
            </Button>
          </Box>
        </CardContent>
      </Card>

      {/* Appointment Statistics */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary" gutterBottom>
                Total Appointments
              </Typography>
              <Typography variant="h4">
                {stats.total}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="success.main" gutterBottom>
                Completed
              </Typography>
              <Typography variant="h4">
                {stats.completed}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary" gutterBottom>
                Upcoming
              </Typography>
              <Typography variant="h4">
                {stats.upcoming}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="error.main" gutterBottom>
                Cancelled
              </Typography>
              <Typography variant="h4">
                {stats.cancelled}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Appointments Table */}
      <Paper>
        <Typography variant="h6" sx={{ p: 2, pb: 0 }}>
          Appointment History
        </Typography>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Date</TableCell>
                <TableCell>Time Slot</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Booked On</TableCell>
                <TableCell>Notes</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {patientAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      No appointments found for this patient
                    </Typography>
                    <Button
                      variant="outlined"
                      startIcon={<CalendarToday />}
                      onClick={() => navigate('/book-appointment')}
                      sx={{ mt: 2 }}
                    >
                      Book First Appointment
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                patientAppointments.map((appointment) => (
                  <TableRow 
                    key={appointment.id} 
                    hover
                    sx={{ 
                      backgroundColor: appointment.status === 'scheduled' && 
                        new Date(appointment.date) >= new Date(new Date().setHours(0, 0, 0)) 
                        ? 'primary.50' 
                        : 'inherit' 
                    }}
                  >
                    <TableCell>
                      <Typography variant="body2" fontWeight="bold">
                        {formatDate(appointment.date)}
                      </Typography>
                      {appointment.status === 'scheduled' && 
                        new Date(appointment.date) >= new Date(new Date().setHours(0, 0, 0)) && (
                        <Chip label="Upcoming" size="small" color="primary" sx={{ mt: 1 }} />
                      )}
                    </TableCell>
                    <TableCell>
                      <Box sx={{ display: 'flex', alignItems: 'center' }}>
                        <AccessTime sx={{ mr: 1, fontSize: 16 }} />
                        <Typography variant="body2">
                          {appointment.timeSlot}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={appointment.status}
                        size="small"
                        color={getStatusColor(appointment.status)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDateTime(appointment.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Typography 
                        variant="body2" 
                        sx={{ 
                          maxWidth: 200, 
                          overflow: 'hidden', 
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        {appointment.notes || 'No notes'}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => handleViewAppointmentDetails(appointment)}
                        title="View Details"
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleAddNotes(appointment)}
                        title="Add/Edit Notes"
                      >
                        <NoteAdd />
                      </IconButton>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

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
          <Button 
            variant="outlined" 
            onClick={() => {
              setDetailDialog(false);
              if (selectedAppointment) handleAddNotes(selectedAppointment);
            }}
          >
            Edit Notes
          </Button>
        </DialogActions>
      </Dialog>

      {/* Notes Dialog */}
      <Dialog open={notesDialog} onClose={() => setNotesDialog(false)} maxWidth="sm" fullWidth>
        <DialogTitle>Appointment Notes</DialogTitle>
        <DialogContent>
          <TextField
            fullWidth
            multiline
            rows={4}
            label="Add notes about this appointment"
            value={appointmentNotes}
            onChange={(e) => setAppointmentNotes(e.target.value)}
            placeholder="Enter consultation details, symptoms, treatment notes, etc..."
            sx={{ mt: 2 }}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotesDialog(false)}>Cancel</Button>
          <Button onClick={handleSaveNotes} variant="contained">
            Save Notes
          </Button>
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

export default PatientAppointmentHistoryPage;
