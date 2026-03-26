import { Box, Typography, Button } from '@mui/material';

const DebugHome = () => {
  console.log('DebugHome rendering');
  
  return (
    <Box sx={{ p: 3, minHeight: '100vh', backgroundColor: '#f5f5f5' }}>
      <Typography variant="h3" gutterBottom>
        Homeopathy Clinic Management System
      </Typography>
      <Typography variant="body1" paragraph>
        Welcome to the Healora Clinic! This is a debug version to test rendering.
      </Typography>
      
      <Box sx={{ mt: 4 }}>
        <Typography variant="h5" gutterBottom>
          Available Features:
        </Typography>
        <ul>
          <li>Patient Registration</li>
          <li>Appointment Booking</li>
          <li>Services Display</li>
          <li>Patient Management</li>
        </ul>
      </Box>
      
      <Button 
        variant="contained" 
        sx={{ mt: 3 }}
        onClick={() => console.log('Button clicked!')}
      >
        Test Button
      </Button>
    </Box>
  );
};

export default DebugHome;
