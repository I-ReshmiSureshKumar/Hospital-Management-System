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
} from '@mui/material';
import {
  Search,
  Edit,
  Visibility,
  PersonAdd,
  Delete,
} from '@mui/icons-material';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import type { RootState } from '../redux/store';
import { deletePatient, setCurrentPatient, setPatients } from '../redux/slices/patientSlice';
import type { Patient } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Notification from '../components/common/Notification';

const PatientsPage: React.FC = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { patients, loading } = useSelector((state: RootState) => state.patients);
  
  const [searchTerm, setSearchTerm] = useState('');
  const [deleteDialog, setDeleteDialog] = useState<{ open: boolean; patient: Patient | null }>({
    open: false,
    patient: null,
  });
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error';
  }>({ open: false, message: '', severity: 'success' });

  // Load patients from localStorage on component mount
  useEffect(() => {
    const loadPatients = async () => {
      try {
        const { patientService } = await import('../services/api');
        const patientsData = await patientService.getPatients();
        
        // Replace Redux store with data from localStorage
        dispatch(setPatients(patientsData));
      } catch (error) {
        console.error('Error loading patients:', error);
      }
    };

    loadPatients();
  }, [dispatch]);

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.contactNumber.includes(searchTerm) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleViewPatient = (patient: Patient) => {
    dispatch(setCurrentPatient(patient));
    navigate(`/patients/${patient.id}`);
  };

  const handleEditPatient = (patient: Patient) => {
    dispatch(setCurrentPatient(patient));
    navigate(`/patients/${patient.id}`);
  };

  const handleDeletePatient = (patient: Patient) => {
    setDeleteDialog({ open: true, patient });
  };

  const confirmDelete = async () => {
    if (deleteDialog.patient) {
      try {
        // Delete from Redux store
        dispatch(deletePatient(deleteDialog.patient.id));
        
        // Also delete from localStorage
        const { patientService } = await import('../services/api');
        await patientService.deletePatient(deleteDialog.patient.id);
        
        setNotification({
          open: true,
          message: 'Patient deleted successfully',
          severity: 'success',
        });
        setDeleteDialog({ open: false, patient: null });
      } catch (error) {
        console.error('Delete patient error:', error);
        setNotification({
          open: true,
          message: 'Failed to delete patient. Please try again.',
          severity: 'error',
        });
      }
    }
  };

  const getAgeColor = (age: number) => {
    if (age < 18) return 'primary';
    if (age < 40) return 'success';
    if (age < 60) return 'warning';
    return 'error';
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  if (loading) {
    return <LoadingSpinner message="Loading patients..." />;
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Registered Patients
        </Typography>
        <Button
          variant="contained"
          startIcon={<PersonAdd />}
          onClick={() => navigate('/register')}
        >
          Add New Patient
        </Button>
      </Box>

      <Paper sx={{ p: 2, mb: 3 }}>
        <TextField
          fullWidth
          placeholder="Search patients by name, phone, or email..."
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
                <TableCell>Name</TableCell>
                <TableCell>Contact</TableCell>
                <TableCell>Age</TableCell>
                <TableCell>Gender</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Registered</TableCell>
                <TableCell align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredPatients.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} align="center" sx={{ py: 4 }}>
                    <Typography variant="h6" color="text.secondary">
                      {searchTerm ? 'No patients found matching your search' : 'No patients registered yet'}
                    </Typography>
                    {!searchTerm && (
                      <Button
                        variant="outlined"
                        startIcon={<PersonAdd />}
                        onClick={() => navigate('/register')}
                        sx={{ mt: 2 }}
                      >
                        Register First Patient
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ) : (
                filteredPatients.map((patient) => (
                  <TableRow key={patient.id} hover>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" fontWeight="bold">
                          {patient.salutation} {patient.name}
                        </Typography>
                        {patient.email && (
                          <Typography variant="caption" color="text.secondary">
                            {patient.email}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2">
                          {patient.contactNumber}
                        </Typography>
                        {patient.alternateNumber && (
                          <Typography variant="caption" color="text.secondary">
                            Alt: {patient.alternateNumber}
                          </Typography>
                        )}
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={`${patient.age} years`}
                        size="small"
                        color={getAgeColor(patient.age)}
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2" textTransform="capitalize">
                        {patient.gender}
                      </Typography>
                    </TableCell>
                    <TableCell>
                      <Box>
                        <Typography variant="body2" noWrap sx={{ maxWidth: 200 }}>
                          {patient.address}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {patient.state}, {patient.pinCode}
                        </Typography>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">
                        {formatDate(patient.createdAt)}
                      </Typography>
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        size="small"
                        onClick={() => handleViewPatient(patient)}
                        title="View Details"
                      >
                        <Visibility />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleEditPatient(patient)}
                        title="Edit Patient"
                      >
                        <Edit />
                      </IconButton>
                      <IconButton
                        size="small"
                        onClick={() => handleDeletePatient(patient)}
                        title="Delete Patient"
                        color="error"
                      >
                        <Delete />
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
          Showing {filteredPatients.length} of {patients.length} patients
        </Typography>
        {patients.length > 0 && (
          <Button
            variant="outlined"
            startIcon={<PersonAdd />}
            onClick={() => navigate('/register')}
          >
            Add Another Patient
          </Button>
        )}
      </Box>

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialog.open} onClose={() => setDeleteDialog({ open: false, patient: null })}>
        <DialogTitle>Confirm Delete</DialogTitle>
        <DialogContent>
          <Typography>
            Are you sure you want to delete patient{' '}
            <strong>
              {deleteDialog.patient?.salutation} {deleteDialog.patient?.name}
            </strong>?
          </Typography>
          <Typography variant="body2" color="error" sx={{ mt: 1 }}>
            This action cannot be undone.
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialog({ open: false, patient: null })}>
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="error" variant="contained">
            Delete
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

export default PatientsPage;
