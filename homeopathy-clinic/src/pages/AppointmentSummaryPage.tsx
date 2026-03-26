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
  IconButton,
  Chip,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import {
  Search,
  Visibility,
  CalendarToday,
  Person,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../redux/store';
import { addAppointment } from '../redux/slices/appointmentSlice';
import type { Appointment } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Notification from '../components/common/Notification';

const AppointmentSummaryPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { patients } = useSelector((state: RootState) => state.patients);
  const { appointments, loading } = useSelector((state: RootState) => state.appointments);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [detailDialog, setDetailDialog] = useState(false);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  // Load appointments from localStorage on component mount
  useEffect(() => {
    const loadAppointments = async () => {
      try {
        const { appointmentService } = await import('../services/api');
        const appointmentsData = await appointmentService.getAppointments();
        
        // Update Redux store with appointments from localStorage
        appointmentsData.forEach(appointment => {
          dispatch(addAppointment(appointment));
        });
      } catch (error) {
        console.error('Error loading appointments:', error);
      }
    };

    if (appointments.length === 0) {
      loadAppointments();
    }
  }, [dispatch, appointments.length]);

  const filteredAppointments = appointments.filter(appointment => {
    const patient = patients.find(p => p.id === appointment.patientId);
    const searchLower = searchTerm.toLowerCase();
    
    return (
      patient?.name.toLowerCase().includes(searchLower) ||
      patient?.contactNumber.includes(searchTerm) ||
      appointment.date.includes(searchTerm) ||
      appointment.timeSlot.toLowerCase().includes(searchLower) ||
      appointment.status.toLowerCase().includes(searchLower)
    );
  });

  const getPatientName = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    return patient ? `${patient.salutation} ${patient.name}` : 'Unknown Patient';
  };

  const getPatientDetails = (patientId: string) => {
    return patients.find(p => p.id === patientId);
  };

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

  const formatTime = (timeSlot: string) => {
    return timeSlot;
  };

  const handleViewDetails = (appointment: Appointment) => {
    setSelectedAppointment(appointment);
    setDetailDialog(true);
  };

  const isUpcoming = (date: string) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return new Date(date) >= today;
  };

  if (loading) {
    return <LoadingSpinner message="Loading appointments..." />;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Appointment Summary
        </Typography>
        <Button
          variant="contained"
          startIcon={<CalendarToday />}
          onClick={() => navigate('/book-appointment')}
        >
          Book New Appointment
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary" gutterBottom>
                Total Appointments
              </Typography>
              <Typography variant="h4">
                {appointments.length}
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
                {appointments.filter(a => a.status === 'completed').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="primary" gutterBottom>
                Scheduled
              </Typography>
              <Typography variant="h4">
                {appointments.filter(a => a.status === 'scheduled').length}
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
                {appointments.filter(a => a.status === 'cancelled').length}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search appointments by patient name, phone, date, or status..."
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
      </Paper>

      <Paper>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Patient</TableCell>
                <TableCell>Date</TableCell>
                <TableCell>Time</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Booked On</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAppointments.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      {searchTerm ? 'No appointments found matching your search' : 'No appointments scheduled yet'}
                    </Typography>
                    {!searchTerm && (
                      <Button
                        variant="outlined"
                        startIcon={<CalendarToday />}
                        onClick={() => navigate('/book-appointment')}
                        sx={{ mt: 2 }}
                      >
                        Book First Appointment
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredAppointments
                  .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                  .map((appointment) => (
                    <TableRow 
                      key={appointment.id} 
                      hover
                      sx={{ 
                        backgroundColor: isUpcoming(appointment.date) && appointment.status === 'scheduled' 
                          ? 'primary.50' 
                          : 'inherit' 
                      }}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="body2" fontWeight="bold">
                            {getPatientName(appointment.patientId)}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            {getPatientDetails(appointment.patientId)?.contactNumber}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatDate(appointment.date)}
                        </Typography>
                        {isUpcoming(appointment.date) && appointment.status === 'scheduled' && (
                          <Chip label="Upcoming" size="small" color="primary" sx={{ mt: 1 }} />
                        )}
                      </TableCell>
                      <TableCell>
                        <Typography variant="body2">
                          {formatTime(appointment.timeSlot)}
                        </Typography>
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
                          {formatDate(appointment.createdAt)}
                        </Typography>
                      </TableCell>
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={() => handleViewDetails(appointment)}
                          title="View Details"
                        >
                          <Visibility />
                        </IconButton>
                      </TableCell>
                    </TableRow>
                  ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Box sx={{ mt: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="body2" color="text.secondary">
          Showing {filteredAppointments.length} of {appointments.length} appointments
        </Typography>
        {appointments.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<CalendarToday />}
            onClick={() => navigate('/book-appointment')}
          >
            Book Another Appointment
          </Button>
        )}
      </Box>

      {/* Appointment Details Dialog */}
      <Dialog open={detailDialog} onClose={() => setDetailDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>Appointment Details</DialogTitle>
        <DialogContent>
          {selectedAppointment && (() => {
            const patient = getPatientDetails(selectedAppointment.patientId);
            return (
              <Box sx={{ mt: 2 }}>
                <Grid container spacing={2}>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Patient Name
                    </Typography>
                    <Typography variant="body1" fontWeight="bold">
                      {patient ? `${patient.salutation} ${patient.name}` : 'Unknown Patient'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Contact Number
                    </Typography>
                    <Typography variant="body1">
                      {patient?.contactNumber || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Appointment Date
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedAppointment.date)}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Time Slot
                    </Typography>
                    <Typography variant="body1">
                      {formatTime(selectedAppointment.timeSlot)}
                    </Typography>
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Status
                    </Typography>
                    <Chip
                      label={selectedAppointment.status}
                      size="small"
                      color={getStatusColor(selectedAppointment.status)}
                    />
                  </Grid>
                  <Grid size={{ xs: 12, md: 6 }}>
                    <Typography variant="body2" color="text.secondary">
                      Booked On
                    </Typography>
                    <Typography variant="body1">
                      {formatDate(selectedAppointment.createdAt)}
                    </Typography>
                  </Grid>
                  {patient && (
                    <>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Email
                        </Typography>
                        <Typography variant="body1">
                          {patient.email || 'N/A'}
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12, md: 6 }}>
                        <Typography variant="body2" color="text.secondary">
                          Age
                        </Typography>
                        <Typography variant="body1">
                          {patient.age} years
                        </Typography>
                      </Grid>
                      <Grid size={{ xs: 12 }}>
                        <Typography variant="body2" color="text.secondary">
                          Address
                        </Typography>
                        <Typography variant="body1">
                          {patient.address}, {patient.state}, {patient.pinCode}
                        </Typography>
                      </Grid>
                    </>
                  )}
                </Grid>
              </Box>
            );
          })()}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDetailDialog(false)}>Close</Button>
          <Button 
            variant="outlined" 
            startIcon={<Person />}
            onClick={() => {
              setDetailDialog(false);
              navigate(`/patients/${selectedAppointment?.patientId}`);
            }}
          >
            View Patient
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

export default AppointmentSummaryPage;
