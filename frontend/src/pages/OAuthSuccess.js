import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import jwtDecode from 'jwt-decode';
import { Box, CircularProgress, Typography, Alert } from '@mui/material';

// Landing page for the Google OAuth redirect. Reads the JWT issued by the
// backend, stores it the same way the email/password login flow does
// (see frontend/src/auth.js), then sends the user into the app.
export default function OAuthSuccess() {
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get('token');

    if (!token) {
      setError('Missing authentication token from Google sign-in.');
      return;
    }

    try {
      let expiry = Date.now() + 24 * 60 * 60 * 1000;
      const decoded = jwtDecode(token);
      if (decoded && decoded.exp) expiry = decoded.exp * 1000;

      localStorage.setItem('authToken', token);
      localStorage.setItem('authTokenExpiry', expiry.toString());

      // Hard redirect so AuthProvider re-initializes from localStorage on mount.
      window.location.href = '/';
    } catch (e) {
      setError('Could not process the Google sign-in token.');
    }
  }, [navigate]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', gap: 2 }}>
      {error ? (
        <Alert severity="error">{error}</Alert>
      ) : (
        <>
          <CircularProgress />
          <Typography>Signing you in...</Typography>
        </>
      )}
    </Box>
  );
}
