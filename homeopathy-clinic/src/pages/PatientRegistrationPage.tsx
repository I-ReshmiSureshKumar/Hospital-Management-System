import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Button,
  Paper,
  Typography,
  FormHelperText,
  Chip,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { useFormik } from 'formik';
import * as Yup from 'yup';
import dayjs, { Dayjs } from 'dayjs';
import { useNavigate } from 'react-router-dom';
import type { Patient } from '../types';
import Notification from '../components/common/Notification';

const validationSchema = Yup.object({
  salutation: Yup.string().required('Salutation is required'),
  name: Yup.string().required('Name is required').min(2, 'Name must be at least 2 characters'),
  gender: Yup.string().required('Gender is required').oneOf(['male', 'female', 'other'], 'Gender must be male, female, or other'),
  dateOfBirth: Yup.date().nullable(),
  age: Yup.number().required('Age is required').positive('Age must be positive').integer('Age must be an integer'),
  aadhaarNumber: Yup.string()
    .matches(/^\d{12}$/, 'Aadhaar must be exactly 12 digits')
    .nullable(),
  address: Yup.string().required('Address is required'),
  addressLine2: Yup.string().nullable(),
  landmark: Yup.string().nullable(),
  city: Yup.string().required('City is required'),
  state: Yup.string().required('State is required'),
  pinCode: Yup.string()
    .matches(/^\d{6}$/, 'PIN code must be exactly 6 digits')
    .required('PIN code is required'),
  contactNumber: Yup.string()
    .matches(/^\d{10}$/, 'Contact number must be exactly 10 digits')
    .required('Contact number is required'),
  alternateNumber: Yup.string()
    .matches(/^\d{10}$/, 'Alternate number must be exactly 10 digits')
    .nullable(),
  email: Yup.string().email('Invalid email format').nullable(),
  diseaseDescription: Yup.string().nullable(),
  services: Yup.array().of(Yup.string()).nullable(),
});

const PatientRegistrationPage: React.FC = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<Array<{id: string; name: string; description: string}>>([]);
  const [notification, setNotification] = useState<{
    open: boolean;
    message: string;
    severity: 'success' | 'error' | 'warning';
  }>({
    open: false,
    message: '',
    severity: 'success',
  });

  // Load services on component mount
  useEffect(() => {
    const loadServices = async () => {
      try {
        const { serviceService } = await import('../services/api');
        const servicesData = await serviceService.getServices();
        setServices(servicesData);
      } catch (error) {
        console.error('Error loading services:', error);
      }
    };
    loadServices();
  }, []);

  const formik = useFormik({
    initialValues: {
      salutation: '',
      name: '',
      gender: '' as 'male' | 'female' | 'other',
      dateOfBirth: null as Dayjs | null,
      age: '',
      aadhaarNumber: '',
      address: '',
      addressLine2: '',
      landmark: '',
      city: '',
      state: '',
      pinCode: '',
      contactNumber: '',
      alternateNumber: '',
      email: '',
      diseaseDescription: '',
      services: [] as string[],
    },
    validationSchema,
    onSubmit: async (values) => {
      try {
        // Check for phone number uniqueness
        const { patientService: ps } = await import('../services/api');
        const existingPatients = await ps.getPatients();
        const duplicatePatient = existingPatients.find((p: Patient) => 
          p.contactNumber === values.contactNumber
        );

        if (duplicatePatient) {
          setNotification({
            open: true,
            message: `Phone number ${values.contactNumber} is already registered with patient ${duplicatePatient.salutation} ${duplicatePatient.name}. Please use a different phone number.`,
            severity: 'error',
          });
          return;
        }

        const patientData: Omit<Patient, 'id' | 'createdAt' | 'updatedAt'> = {
          salutation: values.salutation,
          name: values.name,
          gender: values.gender,
          dateOfBirth: values.dateOfBirth?.format('YYYY-MM-DD'),
          age: parseInt(values.age),
          aadhaarNumber: values.aadhaarNumber || undefined,
          address: values.address,
          addressLine2: values.addressLine2 || undefined,
          landmark: values.landmark || undefined,
          city: values.city,
          state: values.state,
          pinCode: values.pinCode,
          contactNumber: values.contactNumber,
          alternateNumber: values.alternateNumber || undefined,
          email: values.email || undefined,
          diseaseDescription: values.diseaseDescription || undefined,
          services: values.services.length > 0 ? values.services : undefined,
        };

        // Add patient via API to ensure localStorage persistence
        await ps.addPatient(patientData);

        setNotification({
          open: true,
          message: 'Patient registered successfully!',
          severity: 'success',
        });

        // Reset form
        formik.resetForm();

        // Navigate to patients page after successful registration
        setTimeout(() => {
          navigate('/patients');
        }, 2000);
      } catch (error) {
        console.error('Registration error:', error);
        setNotification({
          open: true,
          message: 'Failed to register patient. Please try again.',
          severity: 'error',
        });
      }
    },
  });

  // Custom phone number change handler for real-time validation
  const handlePhoneNumberChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
    formik.setFieldValue('contactNumber', value);
    
    // Real-time phone number validation
    if (value && value.length === 10) {
      try {
        const { patientService } = await import('../services/api');
        const existingPatients = await patientService.getPatients();
        const duplicatePatient = existingPatients.find((p: Patient) => 
          p.contactNumber === value
        );

        if (duplicatePatient) {
          setNotification({
            open: true,
            message: `Warning: Phone number ${value} is already registered with patient ${duplicatePatient.salutation} ${duplicatePatient.name}.`,
            severity: 'warning',
          });
        }
      } catch (error) {
        console.error('Error checking duplicate phone number:', error);
      }
    }
  };

  useEffect(() => {
    if (formik.values.dateOfBirth) {
      const age = dayjs().diff(formik.values.dateOfBirth, 'year');
      formik.setFieldValue('age', age);
    }
  }, [formik.values.dateOfBirth]);

  const salutations = ['Mr.', 'Mrs.', 'Miss', 'Ms.', 'Dr.'];
  const genders = ['male', 'female', 'other'];
  const states = [
    'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
    'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
    'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
    'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
    'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
    'West Bengal', 'Delhi', 'Mumbai', 'Kolkata', 'Chennai', 'Bengaluru',
    'Hyderabad', 'Pune', 'Ahmedabad', 'Jaipur', 'Surat', 'Lucknow', 'Kanpur',
    'Nagpur', 'Indore', 'Thane', 'Bhopal', 'Visakhapatnam', 'Pimpri-Chinchwad',
    'Patna', 'Vadodara', 'Ghaziabad', 'Ludhiana', 'Agra', 'Nashik', 'Faridabad',
    'Meerut', 'Rajkot', 'Kalyan-Dombivali', 'Vasai-Virar', 'Varanasi', 'Srinagar',
    'Dhanbad', 'Jodhpur', 'Amritsar', 'Raipur', 'Allahabad', 'Coimbatore',
    'Jabalpur', 'Gwalior', 'Vijayawada', 'Jodhpur', 'Madurai', 'Raigarh',
    'Kota', 'Chandigarh', 'Guwahati', 'Hubli-Dharwad', 'Mysore', 'Tiruchirappalli'
  ];

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Box>
        <Typography variant="h4" gutterBottom>
          Patient Registration
        </Typography>
        <Paper sx={{ p: 3 }}>
          <form onSubmit={formik.handleSubmit}>
            <Grid container spacing={3}>
              <Grid size={{ xs: 12, md: 3 }}>
                <FormControl fullWidth error={formik.touched.salutation && Boolean(formik.errors.salutation)}>
                  <InputLabel>Salutation *</InputLabel>
                  <Select
                    label="Salutation *"
                    name="salutation"
                    value={formik.values.salutation}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    {salutations.map((salutation) => (
                      <MenuItem key={salutation} value={salutation}>
                        {salutation}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.salutation && formik.errors.salutation && (
                    <FormHelperText>{formik.errors.salutation}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 9 }}>
                <TextField
                  fullWidth
                  label="Name *"
                  name="name"
                  value={formik.values.name}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.name && Boolean(formik.errors.name)}
                  helperText={formik.touched.name && formik.errors.name}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <FormControl fullWidth error={formik.touched.gender && Boolean(formik.errors.gender)}>
                  <InputLabel>Gender *</InputLabel>
                  <Select
                    label="Gender *"
                    name="gender"
                    value={formik.values.gender}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    {genders.map((gender) => (
                      <MenuItem key={gender} value={gender}>
                        {gender.charAt(0).toUpperCase() + gender.slice(1)}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.gender && formik.errors.gender && (
                    <FormHelperText>{formik.errors.gender}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <DatePicker
                  label="Date of Birth"
                  value={formik.values.dateOfBirth}
                  onChange={(value) => formik.setFieldValue('dateOfBirth', value)}
                  maxDate={dayjs()}
                  slotProps={{
                    textField: {
                      fullWidth: true,
                      error: formik.touched.dateOfBirth && Boolean(formik.errors.dateOfBirth),
                      helperText: formik.touched.dateOfBirth && formik.errors.dateOfBirth,
                    },
                  }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Age *"
                  name="age"
                  type="number"
                  value={formik.values.age}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.age && Boolean(formik.errors.age)}
                  helperText={formik.touched.age && formik.errors.age}
                  InputProps={{ inputProps: { min: 0, max: 150 } }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Aadhaar Number"
                  name="aadhaarNumber"
                  value={formik.values.aadhaarNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 12);
                    formik.setFieldValue('aadhaarNumber', value);
                  }}
                  onBlur={formik.handleBlur}
                  error={formik.touched.aadhaarNumber && Boolean(formik.errors.aadhaarNumber)}
                  helperText={formik.touched.aadhaarNumber && formik.errors.aadhaarNumber}
                  inputProps={{ maxLength: 12 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Email"
                  name="email"
                  type="email"
                  value={formik.values.email}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.email && Boolean(formik.errors.email)}
                  helperText={formik.touched.email && formik.errors.email}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <TextField
                  fullWidth
                  label="Disease Description"
                  name="diseaseDescription"
                  multiline
                  rows={3}
                  value={formik.values.diseaseDescription}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.diseaseDescription && Boolean(formik.errors.diseaseDescription)}
                  helperText={formik.touched.diseaseDescription && formik.errors.diseaseDescription}
                  placeholder="Please describe the symptoms, medical history, or reason for consultation..."
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <FormControl fullWidth error={formik.touched.services && Boolean(formik.errors.services)}>
                  <InputLabel>Services (Optional)</InputLabel>
                  <Select
                    label="Services (Optional)"
                    name="services"
                    multiple
                    value={formik.values.services}
                    onChange={(e) => formik.setFieldValue('services', e.target.value)}
                    onBlur={formik.handleBlur}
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
                  {formik.touched.services && formik.errors.services && (
                    <FormHelperText>{formik.errors.services}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Address Line 1 *"
                  name="address"
                  multiline
                  rows={2}
                  value={formik.values.address}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.address && Boolean(formik.errors.address)}
                  helperText={formik.touched.address && formik.errors.address}
                  placeholder="Street address, apartment, suite etc."
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Address Line 2 (Optional)"
                  name="addressLine2"
                  multiline
                  rows={2}
                  value={formik.values.addressLine2 || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Additional address information"
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Landmark (Optional)"
                  name="landmark"
                  value={formik.values.landmark || ''}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  placeholder="Nearby landmark"
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="City *"
                  name="city"
                  value={formik.values.city}
                  onChange={formik.handleChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.city && Boolean(formik.errors.city)}
                  helperText={formik.touched.city && formik.errors.city}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <FormControl fullWidth error={formik.touched.state && Boolean(formik.errors.state)}>
                  <InputLabel>State *</InputLabel>
                  <Select
                    label="State *"
                    name="state"
                    value={formik.values.state}
                    onChange={formik.handleChange}
                    onBlur={formik.handleBlur}
                  >
                    {states.map((state) => (
                      <MenuItem key={state} value={state}>
                        {state}
                      </MenuItem>
                    ))}
                  </Select>
                  {formik.touched.state && formik.errors.state && (
                    <FormHelperText>{formik.errors.state}</FormHelperText>
                  )}
                </FormControl>
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="PIN Code *"
                  name="pinCode"
                  value={formik.values.pinCode}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 6);
                    formik.setFieldValue('pinCode', value);
                  }}
                  onBlur={formik.handleBlur}
                  error={formik.touched.pinCode && Boolean(formik.errors.pinCode)}
                  helperText={formik.touched.pinCode && formik.errors.pinCode}
                  inputProps={{ maxLength: 6 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 4 }}>
                <TextField
                  fullWidth
                  label="Contact Number *"
                  name="contactNumber"
                  value={formik.values.contactNumber}
                  onChange={handlePhoneNumberChange}
                  onBlur={formik.handleBlur}
                  error={formik.touched.contactNumber && Boolean(formik.errors.contactNumber)}
                  helperText={formik.touched.contactNumber && formik.errors.contactNumber}
                  inputProps={{ maxLength: 10 }}
                />
              </Grid>

              <Grid size={{ xs: 12, md: 6 }}>
                <TextField
                  fullWidth
                  label="Alternate Number"
                  name="alternateNumber"
                  value={formik.values.alternateNumber}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, '').slice(0, 10);
                    formik.setFieldValue('alternateNumber', value);
                  }}
                  onBlur={formik.handleBlur}
                  error={formik.touched.alternateNumber && Boolean(formik.errors.alternateNumber)}
                  helperText={formik.touched.alternateNumber && formik.errors.alternateNumber}
                  inputProps={{ maxLength: 10 }}
                />
              </Grid>

              <Grid size={{ xs: 12 }}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => formik.resetForm()}
                    disabled={formik.isSubmitting}
                  >
                    Reset
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={formik.isSubmitting}
                  >
                    {formik.isSubmitting ? 'Registering...' : 'Register Patient'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>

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

export default PatientRegistrationPage;
