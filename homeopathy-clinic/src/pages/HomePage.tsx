import {
  Box,
  Typography,
  Button,
  Card,
  CardContent,
  Paper,
  Container,
  Avatar,
  Grid,
  Fade,
  Stack,
} from '@mui/material';
import {
  LocalHospital,
  Schedule,
  People,
  ArrowForward,
  Spa,
  Healing,
  TrendingUp,
  CheckCircle,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

const HomePage = () => {
  console.log('HomePage rendering');
  
  const navigate = useNavigate();

  const features = [
    {
      icon: <Avatar sx={{ bgcolor: '#2a5c2b', width: 64, height: 64 }}><People sx={{ fontSize: 32, color: 'white' }} /></Avatar>,
      title: 'Patient Registration',
      description: 'Register new patients with comprehensive information and medical history.',
      action: () => navigate('/register'),
      color: '#2a5c2b',
    },
    {
      icon: <Avatar sx={{ bgcolor: '#2a5c2b', width: 64, height: 64 }}><Schedule sx={{ fontSize: 32, color: 'white' }} /></Avatar>,
      title: 'Appointment Booking',
      description: 'Schedule appointments with easy calendar interface and time slot selection.',
      action: () => navigate('/appointment'),
      color: '#2a5c2b',
    },
    {
      icon: <Avatar sx={{ bgcolor: '#2a5c2b', width: 64, height: 64 }}><Spa sx={{ fontSize: 32, color: 'white' }} /></Avatar>,
      title: 'Our Services',
      description: 'Explore our range of homeopathic treatments and specialized care.',
      action: () => navigate('/services'),
      color: '#2a5c2b',
    },
  ];

  const stats = [
    { number: '1000+', label: 'Patients Treated', icon: <People />, color: '#4CAF50' },
    { number: '15+', label: 'Years Experience', icon: <Healing />, color: '#2196F3' },
    { number: '50+', label: 'Treatment Types', icon: <Spa />, color: '#FF9800' },
    { number: '98%', label: 'Success Rate', icon: <TrendingUp />, color: '#9C27B0' },
  ];

  const processSteps = [
    { 
      title: 'Book Appointment', 
      description: 'Schedule your visit easily through our online booking system',
      icon: <Schedule />,
      color: '#4CAF50'
    },
    { 
      title: 'Consultation', 
      description: 'Meet with our experienced homeopathic practitioners',
      icon: <People />,
      color: '#2196F3'
    },
    { 
      title: 'Treatment', 
      description: 'Receive personalized homeopathic treatment plans',
      icon: <Spa />,
      color: '#FF9800'
    },
    { 
      title: 'Follow-up', 
      description: 'Track your progress and adjust treatment as needed',
      icon: <CheckCircle />,
      color: '#9C27B0'
    },
  ];

  return (
    <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
      <Box sx={{ py: { xs: 4, md: 6 } }}>
        {/* Hero Section */}
        <Paper
          sx={{
            p: { xs: 4, md: 8 },
            mb: 6,
            background: 'linear-gradient(135deg, #2a5c2b 0%, #1e3d1f 100%)',
            color: 'white',
            textAlign: 'center',
            borderRadius: 4,
            position: 'relative',
            overflow: 'hidden',
          }}
        >
          <Box sx={{ position: 'relative', zIndex: 1 }}>
            <Avatar sx={{ width: 100, height: 100, bgcolor: 'rgba(255,255,255,0.15)', mb: 4, mx: 'auto' }}>
              <LocalHospital sx={{ fontSize: 50 }} />
            </Avatar>
            <Typography variant="h2" component="h1" gutterBottom fontWeight="bold" sx={{ fontSize: { xs: '2.5rem', md: '3.5rem' } }}>
              Welcome to Healora Clinic
            </Typography>
            <Typography variant="h5" sx={{ mb: 4, opacity: 0.9, fontWeight: 400, fontSize: { xs: '1.2rem', md: '1.5rem' } }}>
              Your Path to Natural Healing and Holistic Wellness
            </Typography>
            <Typography variant="body1" sx={{ mb: 6, maxWidth: 800, mx: 'auto', opacity: 0.8, lineHeight: 1.7, fontSize: '1.1rem' }}>
              Experience the power of homeopathy with our personalized treatment approaches. 
              We combine traditional wisdom with modern healthcare practices to provide 
              effective and gentle healing solutions for your optimal well-being.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" alignItems="center">
              <Button
                variant="contained"
                size="large"
                onClick={() => navigate('/register')}
                sx={{
                  backgroundColor: 'white',
                  color: '#2a5c2b',
                  fontWeight: 700,
                  px: 4,
                  py: 2,
                  borderRadius: 2,
                  fontSize: '1.1rem',
                  '&:hover': {
                    backgroundColor: '#f5f5f5',
                    transform: 'translateY(-2px)',
                    boxShadow: 4,
                  },
                }}
              >
                Get Started
                <ArrowForward sx={{ ml: 1 }} />
              </Button>
              <Button
                variant="outlined"
                size="large"
                onClick={() => navigate('/appointment')}
                sx={{
                  borderColor: 'white',
                  color: 'white',
                  fontWeight: 600,
                  px: 4,
                  py: 2,
                  borderRadius: 2,
                  fontSize: '1.1rem',
                  '&:hover': {
                    borderColor: 'white',
                    backgroundColor: 'rgba(255,255,255,0.1)',
                  },
                }}
              >
                Book Appointment
              </Button>
            </Stack>
          </Box>
        </Paper>

        {/* Stats Section */}
        <Box sx={{ mb: 8 }}>
          <Grid container spacing={3}>
            {stats.map((stat, index) => (
              <Grid size={{ xs: 6, md: 3 }} key={index}>
                <Paper
                  sx={{
                    p: 4,
                    textAlign: 'center',
                    background: 'white',
                    border: '1px solid #e0e0e0',
                    borderRadius: 3,
                    transition: 'all 0.3s ease',
                    height: '100%',
                    '&:hover': {
                      transform: 'translateY(-8px)',
                      boxShadow: '0 12px 30px rgba(0,0,0,0.15)',
                    },
                  }}
                >
                  <Avatar sx={{ bgcolor: stat.color, width: 60, height: 60, mb: 3, mx: 'auto' }}>
                    {stat.icon}
                  </Avatar>
                  <Typography variant="h3" color="#2a5c2b" fontWeight="bold" sx={{ mb: 1 }}>
                    {stat.number}
                  </Typography>
                  <Typography variant="body1" color="#666" sx={{ fontWeight: 500 }}>
                    {stat.label}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Features Section */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom color="#2a5c2b" fontWeight="bold" sx={{ mb: 2 }}>
            Our Services
          </Typography>
          <Typography variant="body1" textAlign="center" color="#666" sx={{ mb: 6, maxWidth: 600, mx: 'auto', fontSize: '1.1rem' }}>
            Comprehensive homeopathic care for all your health needs
          </Typography>
          <Grid container spacing={4}>
            {features.map((feature, index) => (
              <Grid size={{ xs: 12, md: 4 }} key={index}>
                <Fade in timeout={600 + index * 100}>
                  <Card
                    sx={{
                      height: '100%',
                      display: 'flex',
                      flexDirection: 'column',
                      transition: 'all 0.3s ease',
                      border: '1px solid #e0e0e0',
                      borderRadius: 4,
                      '&:hover': {
                        transform: 'translateY(-12px)',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.1)',
                      },
                    }}
                  >
                    <CardContent sx={{ flexGrow: 1, textAlign: 'center', p: 4 }}>
                      <Box sx={{ mb: 3 }}>{feature.icon}</Box>
                      <Typography variant="h5" component="h3" gutterBottom color="#2a5c2b" fontWeight="bold" sx={{ mb: 2 }}>
                        {feature.title}
                      </Typography>
                      <Typography variant="body1" color="#666" sx={{ mb: 4, lineHeight: 1.6, fontSize: '1rem' }}>
                        {feature.description}
                      </Typography>
                      <Button
                        variant="outlined"
                        onClick={feature.action}
                        endIcon={<ArrowForward />}
                        sx={{
                          borderColor: '#2a5c2b',
                          color: '#2a5c2b',
                          fontWeight: 600,
                          px: 3,
                          py: 1.5,
                          borderRadius: 2,
                          '&:hover': {
                            borderColor: '#2f6331',
                            backgroundColor: '#f1f8e9',
                          },
                        }}
                      >
                        Learn More
                      </Button>
                    </CardContent>
                  </Card>
                </Fade>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* Process Section */}
        <Box sx={{ mb: 8 }}>
          <Typography variant="h3" component="h2" textAlign="center" gutterBottom color="#2a5c2b" fontWeight="bold" sx={{ mb: 2 }}>
            How It Works
          </Typography>
          <Typography variant="body1" textAlign="center" color="#666" sx={{ mb: 6, maxWidth: 600, mx: 'auto', fontSize: '1.1rem' }}>
            Simple steps to start your healing journey
          </Typography>
          <Grid container spacing={4}>
            {processSteps.map((step, index) => (
              <Grid size={{ xs: 12, md: 3 }} key={index}>
                <Paper
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    background: 'white',
                    border: '1px solid #e0e0e0',
                    borderRadius: 4,
                    height: '100%',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: '0 8px 25px rgba(0,0,0,0.1)',
                    },
                  }}
                >
                  <Avatar sx={{ bgcolor: step.color, width: 56, height: 56, mb: 3, mx: 'auto' }}>
                    {step.icon}
                  </Avatar>
                  <Typography variant="h6" gutterBottom color="#2a5c2b" fontWeight="bold" sx={{ mb: 2 }}>
                    {step.title}
                  </Typography>
                  <Typography variant="body2" color="#666" sx={{ lineHeight: 1.5 }}>
                    {step.description}
                  </Typography>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>

        {/* CTA Section */}
        <Paper sx={{ 
          p: { xs: 4, md: 6 }, 
          background: 'linear-gradient(135deg, #f1f8e9 0%, #e8f5e9 100%)',
          border: '1px solid #c8e6c9',
          borderRadius: 4,
          textAlign: 'center',
        }}>
          <Typography variant="h4" component="h2" gutterBottom color="#2a5c2b" fontWeight="bold" sx={{ mb: 3 }}>
            Ready to Start Your Healing Journey?
          </Typography>
          <Typography variant="body1" color="#666" sx={{ mb: 4, maxWidth: 600, mx: 'auto', lineHeight: 1.6, fontSize: '1.1rem' }}>
            Join thousands of patients who have found relief through our natural, personalized homeopathic treatments.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={() => navigate('/register')}
            sx={{
              backgroundColor: '#2a5c2b',
              color: 'white',
              fontWeight: 700,
              px: 5,
              py: 2,
              borderRadius: 2,
              fontSize: '1.1rem',
              '&:hover': {
                backgroundColor: '#1e3d1f',
                transform: 'translateY(-2px)',
                boxShadow: 4,
              },
            }}
          >
            Book Your First Appointment
            <ArrowForward sx={{ ml: 1 }} />
          </Button>
        </Paper>
      </Box>
    </Container>
  );
};

export default HomePage;
