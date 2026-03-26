import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Paper,
  Container,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import { useNavigate } from 'react-router-dom';
import type { Service } from '../types';
import LoadingSpinner from '../components/common/LoadingSpinner';

const ServicesPage: React.FC = () => {
  const navigate = useNavigate();
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const mockServices: Service[] = [
          {
            id: '1',
            name: 'Pranic Healing',
            description: 'Pranic Healing is a non-touch energy healing system that works on the body’s energy field (aura) to promote physical and emotional well-being. It focuses on cleansing and energizing the body’s energy centers (chakras) to accelerate the natural healing process. This therapy is gentle, safe, and can help reduce stress, improve mental clarity, and support recovery from various ailments.',
            icon: '🏥',
          },
          {
            id: '2',
            name: 'Naturopathy',
            description: 'Naturopathy is a holistic healing approach that uses natural therapies like diet, herbs, yoga, and lifestyle changes to restore health.',
            icon: '💇',
          },
          {
            id: '3',
            name: 'Homeopathy',
            description: 'Homeopathy is a gentle and holistic system of medicine based on the principle of “like cures like.”',
            icon: '🩺',
          },
          {
            id: '4',
            name: 'PhysioTherapy',
            description: 'Physiotherapy is a rehabilitative treatment that helps restore movement and function through exercises, manual therapy, and modalities.',
            icon: '♀️',
          }
        ];
        
        setTimeout(() => {
          setServices(mockServices);
          setLoading(false);
        }, 500);
      } catch (error) {
        console.error('Error fetching services:', error);
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const handleBookAppointment = () => {
    navigate('/appointment');
  };

  if (loading) {
    return <LoadingSpinner message="Loading services..." />;
  }

  return (
    <Container maxWidth="lg">
      <Box sx={{ py: 4 }}>
        <Box sx={{ textAlign: 'center', mb: 6 }}>
          <Typography variant="h3" component="h1" gutterBottom>
            Our Services
          </Typography>
          <Typography variant="h6" color="text.secondary" paragraph>
            Comprehensive Homeopathic Care for Your Health and Wellness
          </Typography>
          <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
            Discover our range of specialized homeopathic treatments designed to address your unique health concerns. 
            Our experienced practitioners provide personalized care using natural remedies that work in harmony with your body.
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {services.map((service) => (
            <Grid size={{ xs: 12, md: 6, lg: 4 }} key={service.id}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  transition: 'transform 0.3s ease, box-shadow 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-8px)',
                    boxShadow: 6,
                  },
                }}
              >
                <Box
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    backgroundColor: 'primary.main',
                    color: 'primary.contrastText',
                  }}
                >
                  <Typography variant="h3" component="div">
                    {service.icon}
                  </Typography>
                </Box>
                <CardContent sx={{ flexGrow: 1, p: 3 }}>
                  <Typography variant="h5" component="h2" gutterBottom fontWeight="bold">
                    {service.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" paragraph>
                    {service.description}
                  </Typography>
                  <Button
                    variant="outlined"
                    fullWidth
                    onClick={handleBookAppointment}
                    sx={{ mt: 'auto' }}
                  >
                    Book Consultation
                  </Button>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>

        <Paper sx={{ p: 4, mt: 6, backgroundColor: 'grey.50' }}>
          <Typography variant="h4" component="h2" gutterBottom textAlign="center">
            Why Choose Homeopathy?
          </Typography>
          <Grid container spacing={3} sx={{ mt: 2 }}>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary.main" gutterBottom>
                  🌿 Natural & Safe
                </Typography>
                <Typography variant="body2">
                  No side effects, non-addictive remedies suitable for all ages including infants and elderly.
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary.main" gutterBottom>
                  🎯 Holistic Approach
                </Typography>
                <Typography variant="body2">
                  Treats the person as a whole, addressing root causes rather than just symptoms.
                </Typography>
              </Box>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <Box sx={{ textAlign: 'center' }}>
                <Typography variant="h6" color="primary.main" gutterBottom>
                  💊 Personalized Care
                </Typography>
                <Typography variant="body2">
                  Treatment plans tailored to your unique constitution and specific health concerns.
                </Typography>
              </Box>
            </Grid>
          </Grid>
        </Paper>

        <Box sx={{ textAlign: 'center', mt: 6 }}>
          <Typography variant="h5" gutterBottom>
            Ready to Start Your Healing Journey?
          </Typography>
          <Typography variant="body1" color="text.secondary" paragraph>
            Book an appointment today and experience the benefits of natural homeopathic treatment.
          </Typography>
          <Button
            variant="contained"
            size="large"
            onClick={handleBookAppointment}
            sx={{ px: 4, py: 1.5 }}
          >
            Book Appointment Now
          </Button>
        </Box>
      </Box>
    </Container>
  );
};

export default ServicesPage;
