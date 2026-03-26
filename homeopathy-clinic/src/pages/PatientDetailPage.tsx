import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Paper,
  Typography,
  Button,
  Chip,
  Divider,
  IconButton,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  ArrowBack,
  Edit,
  Save,
  Cancel,
  Phone,
  Email,
  LocationOn,
  CalendarToday,
  Person,
} from '@mui/icons-material';
import { useParams, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import type { RootState } from '../redux/store';
import { updatePatient, setCurrentPatient, setPatients } from '../redux/slices/patientSlice';
import type { Patient } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Notification from '../components/common/Notification';

const PatientDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { patients, currentPatient, loading } = useSelector((state: RootState) => state.patients);
  
  const [patient, setPatient] = useState<Patient | null>(currentPatient);
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Patient>>({});
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning';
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

  useEffect(() => {
    if (id && patients.length > 0) {
      const foundPatient = patients.find(p => p.id === id);
      if (foundPatient) {
        setPatient(foundPatient);
        setEditForm(foundPatient);
      } else {
        // If patient not found in Redux, try to get from API
        const getPatient = async () => {
          try {
            const { patientService } = await import('../services/api');
            const patientsData = await patientService.getPatients();
            const patientData = patientsData.find(p => p.id === id);
            if (patientData) {
              setPatient(patientData);
              setEditForm(patientData);
              dispatch(setCurrentPatient(patientData));
            } else {
              navigate('/patients');
            }
          } catch (error) {
            console.error('Error loading patient:', error);
            navigate('/patients');
          }
        };
        getPatient();
      }
    }
  }, [id, patients, dispatch, navigate]);

  const handleEdit = () => {
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (patient) {
      setEditForm(patient);
    }
  };

  const handleSave = async () => {
    if (!patient || !id) return;

    try {
      const updatedPatient = {
        ...editForm,
        updatedAt: new Date().toISOString(),
      } as Patient;

      // Check for phone number uniqueness (exclude current patient)
      const duplicatePatient = patients.find(p => 
        p.contactNumber === updatedPatient.contactNumber && p.id !== id
      );

      if (duplicatePatient) {
        setNotification({
          open: true,
          message: `Phone number ${updatedPatient.contactNumber} is already registered with patient ${duplicatePatient.salutation} ${duplicatePatient.name}. Please use a different phone number.`,
          severity: 'error',
        });
        return;
      }

      // Update patient in Redux store
      dispatch(updatePatient(updatedPatient));
      
      // Also update in localStorage via API
      const { patientService } = await import('../services/api');
      await patientService.updatePatient(id, updatedPatient);
      
      setPatient(updatedPatient);
      setIsEditing(false);
      
      setNotification({
        open: true,
        message: 'Patient information updated successfully',
        severity: 'success',
      });
    } catch (error) {
      console.error('Update patient error:', error);
      setNotification({
        open: true,
        message: 'Failed to update patient information',
        severity: 'error',
      });
    }
  };

  const handleFormChange = (field: keyof Patient, value: any) => {
    setEditForm(prev => ({
      ...prev,
      [field]: value,
    }));

    // Real-time phone number validation
    if (field === 'contactNumber' && value) {
      const duplicatePatient = patients.find(p => 
        p.contactNumber === value && p.id !== id
      );

      if (duplicatePatient) {
        setNotification({
          open: true,
          message: `Warning: Phone number ${value} is already registered with patient ${duplicatePatient.salutation} ${duplicatePatient.name}.`,
          severity: 'warning',
        });
      }
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const getAgeColor = (age: number) => {
    if (age < 18) return 'primary';
    if (age < 40) return 'success';
    if (age < 60) return 'warning';
    return 'error';
  };

  if (loading) {
    return <LoadingSpinner message="Loading patient details..." />;
  }

  if (!patient) {
    return (
      <Box sx={{ textAlign: 'center', py: 4 }}>
        <Typography variant="h6" color="text.secondary">
          Patient not found
        </Typography>
        <Button
          variant="outlined"
          startIcon={<ArrowBack />}
          onClick={() => navigate('/patients')}
          sx={{ mt: 2 }}
        >
          Back to Patients
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <IconButton onClick={() => navigate('/patients')} sx={{ mr: 2 }}>
          <ArrowBack />
        </IconButton>
        <Typography variant="h4" sx={{ flexGrow: 1 }}>
          Patient Details
        </Typography>
        {!isEditing ? (
          <Button
            variant="contained"
            startIcon={<Edit />}
            onClick={handleEdit}
          >
            Edit Patient
          </Button>
        ) : (
          <Box>
            <Button
              variant="outlined"
              startIcon={<Cancel />}
              onClick={handleCancel}
              sx={{ mr: 1 }}
            >
              Cancel
            </Button>
            <Button
              variant="contained"
              startIcon={<Save />}
              onClick={handleSave}
            >
              Save Changes
            </Button>
          </Box>
        )}
      </Box>

      <Grid container spacing={3}>
        {/* Personal Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {isEditing ? (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 4 }}>
                  <FormControl fullWidth>
                    <InputLabel>Salutation</InputLabel>
                    <Select
                      value={editForm.salutation || ''}
                      onChange={(e) => handleFormChange('salutation', e.target.value)}
                    >
                      <MenuItem value="Mr.">Mr.</MenuItem>
                      <MenuItem value="Mrs.">Mrs.</MenuItem>
                      <MenuItem value="Miss">Miss</MenuItem>
                      <MenuItem value="Ms.">Ms.</MenuItem>
                      <MenuItem value="Dr.">Dr.</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 8 }}>
                  <TextField
                    fullWidth
                    label="Name"
                    value={editForm.name || ''}
                    onChange={(e) => handleFormChange('name', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControl fullWidth>
                    <InputLabel>Gender</InputLabel>
                    <Select
                      value={editForm.gender || ''}
                      onChange={(e) => handleFormChange('gender', e.target.value)}
                    >
                      <MenuItem value="male">Male</MenuItem>
                      <MenuItem value="female">Female</MenuItem>
                      <MenuItem value="other">Other</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Age"
                    type="number"
                    value={editForm.age || ''}
                    onChange={(e) => handleFormChange('age', Number(e.target.value))}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="Date of Birth"
                    type="date"
                    value={editForm.dateOfBirth || ''}
                    onChange={(e) => handleFormChange('dateOfBirth', e.target.value)}
                    InputLabelProps={{ shrink: true }}
                  />
                </Grid>
              </Grid>
            ) : (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Person sx={{ mr: 1, color: 'text.secondary' }} />
                  <Typography variant="h5">
                    {patient.salutation} {patient.name}
                  </Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
                    Gender:
                  </Typography>
                  <Chip
                    label={patient.gender.charAt(0).toUpperCase() + patient.gender.slice(1)}
                    size="small"
                    color="primary"
                  />
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ mr: 2 }}>
                    Age:
                  </Typography>
                  <Chip
                    label={`${patient.age} years`}
                    size="small"
                    color={getAgeColor(patient.age)}
                  />
                </Box>
                {patient.dateOfBirth && (
                  <Box sx={{ display: 'flex', alignItems: 'center' }}>
                    <CalendarToday sx={{ mr: 1, fontSize: 16, color: 'text.secondary' }} />
                    <Typography variant="body2">
                      DOB: {formatDate(patient.dateOfBirth)}
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Contact Information */}
        <Grid size={{ xs: 12, md: 6 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Contact Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {isEditing ? (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Contact Number"
                    value={editForm.contactNumber || ''}
                    onChange={(e) => handleFormChange('contactNumber', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Alternate Number"
                    value={editForm.alternateNumber || ''}
                    onChange={(e) => handleFormChange('alternateNumber', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Email"
                    type="email"
                    value={editForm.email || ''}
                    onChange={(e) => handleFormChange('email', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Aadhaar Number"
                    value={editForm.aadhaarNumber || ''}
                    onChange={(e) => handleFormChange('aadhaarNumber', e.target.value)}
                  />
                </Grid>
              </Grid>
            ) : (
              <Box>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Phone sx={{ mr: 1, color: 'text.secondary' }} />
                  <Box>
                    <Typography variant="body1">
                      {patient.contactNumber}
                    </Typography>
                    {patient.alternateNumber && (
                      <Typography variant="body2" color="text.secondary">
                        Alt: {patient.alternateNumber}
                      </Typography>
                    )}
                  </Box>
                </Box>
                {patient.email && (
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                    <Email sx={{ mr: 1, color: 'text.secondary' }} />
                    <Typography variant="body2">
                      {patient.email}
                    </Typography>
                  </Box>
                )}
                {patient.aadhaarNumber && (
                  <Typography variant="body2" sx={{ mb: 1 }}>
                    <strong>Aadhaar:</strong> {patient.aadhaarNumber}
                  </Typography>
                )}
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Address Information */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Address Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            
            {isEditing ? (
              <Grid container spacing={2}>
                <Grid size={{ xs: 12 }}>
                  <TextField
                    fullWidth
                    label="Address"
                    multiline
                    rows={2}
                    value={editForm.address || ''}
                    onChange={(e) => handleFormChange('address', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="State"
                    value={editForm.state || ''}
                    onChange={(e) => handleFormChange('state', e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField
                    fullWidth
                    label="PIN Code"
                    value={editForm.pinCode || ''}
                    onChange={(e) => handleFormChange('pinCode', e.target.value)}
                  />
                </Grid>
              </Grid>
            ) : (
              <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                <LocationOn sx={{ mr: 1, mt: 0.5, color: 'text.secondary' }} />
                <Box>
                  <Typography variant="body1" paragraph>
                    {patient.address}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {patient.state}, {patient.pinCode}
                  </Typography>
                </Box>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Registration Information */}
        <Grid size={{ xs: 12 }}>
          <Paper sx={{ p: 3 }}>
            <Typography variant="h6" gutterBottom>
              Registration Information
            </Typography>
            <Divider sx={{ mb: 2 }} />
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Registered Date
                </Typography>
                <Typography variant="body1">
                  {formatDate(patient.createdAt)}
                </Typography>
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <Typography variant="body2" color="text.secondary">
                  Last Updated
                </Typography>
                <Typography variant="body1">
                  {formatDate(patient.updatedAt)}
                </Typography>
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>

      <Notification
        open={notification.open}
        message={notification.message}
        severity={notification.severity}
        onClose={() => setNotification({ ...notification, open: false })}
      />
    </Box>
  );
};

export default PatientDetailPage;
