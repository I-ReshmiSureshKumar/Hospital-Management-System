import React, { useState } from 'react';
import {
  Box,
  Typography,
  TextField,
  Button,
  Paper,
  Divider,
  Tabs,
  Tab,
  Select,
  MenuItem,
  FormControl,
  Chip,
  Avatar,
} from '@mui/material';
import {
  ArrowBack,
  Person,
  MedicalServices,
  CalendarToday,
  LocalHospital,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

function TabPanel(props: TabPanelProps) {
  const { children, value, index, ...other } = props;

  return (
    <div
      role="tabpanel"
      hidden={value !== index}
      id={`registration-tabpanel-${index}`}
      aria-labelledby={`registration-tab-${index}`}
      {...other}
    >
      {value === index && <Box sx={{ p: 3 }}>{children}</Box>}
    </div>
  );
}

const RegistrationPage = () => {
  const navigate = useNavigate();
  const [tabValue, setTabValue] = useState(0);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    email: '',
    comments: '',
  });

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTabValue(newValue);
  };

  const handleInputChange = (field: string) => (event: any) => {
    setFormData({
      ...formData,
      [field]: event.target.value,
    });
  };

  const handleBack = () => {
    navigate('/');
  };

  const handleNext = () => {
    // Handle next step logic
    console.log('Form data:', formData);
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        p: 2,
        position: 'relative',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: 'url(https://images.unsplash.com/photo-1538108149393-fbbd81895907?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          opacity: 0.1,
          zIndex: 0,
        },
      }}
    >
      <Box
        sx={{
          position: 'relative',
          zIndex: 1,
          width: '100%',
          maxWidth: '1200px',
        }}
      >
        <Paper
          elevation={24}
          sx={{
            borderRadius: 4,
            overflow: 'hidden',
            background: 'rgba(255, 255, 255, 0.95)',
            backdropFilter: 'blur(10px)',
          }}
        >
          {/* Header */}
          <Box sx={{ display: 'flex', borderBottom: '1px solid rgba(0,0,0,0.1)' }}>
            <Box sx={{ flex: 1, p: 3 }}>
              <Typography variant="h4" fontWeight="bold" color="primary">
                Customer Information
              </Typography>
            </Box>
            <Divider orientation="vertical" flexItem />
            <Box sx={{ flex: 1, p: 3, background: 'linear-gradient(135deg, #017da7 0%, #4fb3d1 100%)' }}>
              <Typography variant="h4" fontWeight="bold" color="white">
                Summary
              </Typography>
            </Box>
          </Box>

          <Box sx={{ display: 'flex', minHeight: '600px' }}>
            {/* Left Side - Form */}
            <Box sx={{ flex: 1 }}>
              {/* Icon and Instructions */}
              <Box sx={{ p: 3, textAlign: 'center', background: 'rgba(1, 125, 167, 0.05)' }}>
                <Avatar
                  sx={{
                    width: 64,
                    height: 64,
                    bgcolor: 'primary.main',
                    mx: 'auto',
                    mb: 2,
                  }}
                >
                  <Person sx={{ fontSize: 32 }} />
                </Avatar>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Enter Your Information
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Please provide your contact information to proceed with the appointment booking.
                </Typography>
              </Box>

              {/* Tabs */}
              <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                <Tabs value={tabValue} onChange={handleTabChange}>
                  <Tab label="New Customer" />
                  <Tab label="Already have an account?" />
                </Tabs>
              </Box>

              {/* Tab Panels */}
              <TabPanel value={tabValue} index={0}>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                  {/* Name Fields */}
                  <Box sx={{ display: 'flex', gap: 2 }}>
                    <TextField
                      fullWidth
                      label="First Name"
                      value={formData.firstName}
                      onChange={handleInputChange('firstName')}
                      variant="outlined"
                    />
                    <TextField
                      fullWidth
                      label="Last Name"
                      value={formData.lastName}
                      onChange={handleInputChange('lastName')}
                      variant="outlined"
                    />
                  </Box>

                  {/* Phone Field */}
                  <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                    <FormControl sx={{ minWidth: 120 }}>
                      <Select
                        value="+1"
                        onChange={() => {}}
                        displayEmpty
                        inputProps={{ 'aria-label': 'Country code' }}
                      >
                        <MenuItem value="+1">+1</MenuItem>
                        <MenuItem value="+91">+91</MenuItem>
                        <MenuItem value="+44">+44</MenuItem>
                      </Select>
                    </FormControl>
                    <TextField
                      fullWidth
                      label="Phone Number"
                      value={formData.phone}
                      onChange={handleInputChange('phone')}
                      variant="outlined"
                      type="tel"
                    />
                  </Box>

                  {/* Email Field */}
                  <TextField
                    fullWidth
                    label="Email Address"
                    value={formData.email}
                    onChange={handleInputChange('email')}
                    variant="outlined"
                    type="email"
                  />

                  {/* Comments Field */}
                  <TextField
                    fullWidth
                    label="Add Comments"
                    value={formData.comments}
                    onChange={handleInputChange('comments')}
                    variant="outlined"
                    multiline
                    rows={4}
                    placeholder="Any additional information or special requirements..."
                  />

                  {/* Action Buttons */}
                  <Box sx={{ display: 'flex', gap: 2, mt: 2 }}>
                    <Button
                      variant="outlined"
                      startIcon={<ArrowBack />}
                      onClick={handleBack}
                      sx={{ flex: 1 }}
                    >
                      Back
                    </Button>
                    <Button
                      variant="contained"
                      onClick={handleNext}
                      sx={{ flex: 1 }}
                    >
                      Next
                    </Button>
                  </Box>
                </Box>
              </TabPanel>

              <TabPanel value={tabValue} index={1}>
                <Box sx={{ textAlign: 'center', py: 8 }}>
                  <Typography variant="h6" gutterBottom>
                    Already have an account?
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    Please sign in to continue with your appointment booking.
                  </Typography>
                  <Button variant="contained" size="large">
                    Sign In
                  </Button>
                </Box>
              </TabPanel>

              {/* Questions Section
              <Box sx={{ p: 3, borderTop: '1px solid rgba(0,0,0,0.1)', mt: 'auto' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Question color="primary" />
                  <Typography variant="body2" color="text.secondary">
                    Questions? Call us at{' '}
                    <Typography component="span" variant="body2" color="primary" fontWeight="bold">
                      +1 (555) 123-4567
                    </Typography>
                  </Typography>
                </Box>
              </Box> */}
            </Box>

            {/* Right Side - Summary */}
            <Box sx={{ flex: 1, background: 'linear-gradient(135deg, #017da7 0%, #4fb3d1 100%)', p: 4 }}>
              <Box sx={{ color: 'white', height: '100%', display: 'flex', flexDirection: 'column' }}>
                <Typography variant="h5" fontWeight="bold" gutterBottom>
                  Appointment Details
                </Typography>

                {/* Service Info */}
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <MedicalServices />
                    <Typography variant="h6">Orthopedics</Typography>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                    <CalendarToday />
                    <Typography variant="body1">March 26, 08:00am</Typography>
                  </Box>
                </Box>

                {/* Cost Breakdown */}
                <Box sx={{ background: 'rgba(255,255,255,0.1)', borderRadius: 2, p: 3, mb: 4 }}>
                  <Typography variant="h6" fontWeight="bold" gutterBottom>
                    COST BREAKDOWN
                  </Typography>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 2 }}>
                    <Typography>Orthopedics</Typography>
                    <Typography fontWeight="bold">$150.00</Typography>
                  </Box>
                  <Divider sx={{ borderColor: 'rgba(255,255,255,0.3)', my: 2 }} />
                  <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography variant="h6" fontWeight="bold">
                      Total Price
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      $150.00
                    </Typography>
                  </Box>
                </Box>

                {/* Additional Info */}
                <Box sx={{ mt: 'auto' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
                    <LocalHospital />
                    <Typography variant="body2">
                      Professional medical consultation with certified orthopedic specialist
                    </Typography>
                  </Box>
                  <Chip
                    label="Confirmed Appointment"
                    sx={{
                      background: 'rgba(255,255,255,0.2)',
                      color: 'white',
                      fontWeight: 'bold',
                      '& .MuiChip-icon': {
                        color: 'white',
                      },
                    }}
                  />
                </Box>
              </Box>
            </Box>
          </Box>
        </Paper>
      </Box>
    </Box>
  );
};

export default RegistrationPage;
