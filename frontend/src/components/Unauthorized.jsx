import React from 'react';
import { Box, Typography, Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const Unauthorized = () => {
  const navigate = useNavigate();

  return (
    <Box
      display="flex"
      flexDirection="column"
      justifyContent="center"
      alignItems="center"
      minHeight="80vh"
      textAlign="center"
      p={3}
    >
      <Typography variant="h4" color="error" gutterBottom>
        403 - Unauthorized Access
      </Typography>
      <Typography variant="h6" gutterBottom>
        You don't have permission to access this page.
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        Please contact the administrator if you believe this is an error.
      </Typography>
      <Button
        variant="contained"
        color="primary"
        onClick={() => navigate('/')}
        sx={{ mt: 3 }}
      >
        Return to Home
      </Button>
    </Box>
  );
};

export default Unauthorized;