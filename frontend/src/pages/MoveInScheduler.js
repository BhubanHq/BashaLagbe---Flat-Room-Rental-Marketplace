import React, { useEffect, useState } from 'react';
import apiClient from '../config/axios';
import { useAuth } from '../auth';
import { useNavigate, useLocation } from 'react-router-dom';
import { Box, Container, Paper, Typography, TextField, Button, List, ListItem, ListItemText, CircularProgress } from '@mui/material';

export default function MoveInScheduler() {
  const location = useLocation();
  const initialListingId = new URLSearchParams(location.search).get('listingId') || '';
  const [listingId, setListingId] = useState(initialListingId);
  const [slots, setSlots] = useState([]);
  const [loading, setLoading] = useState(false);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (listingId) fetchSlots();
    // eslint-disable-next-line
  }, [listingId]);

  async function fetchSlots() {
    setLoading(true);
    try {
      const res = await apiClient.get('/api/movein/slots', { params: { listingId } });
      setSlots(res.data);
    } catch (e) { console.error(e); }
    setLoading(false);
  }

  async function book(slotId) {
    try {
      if (!user) return navigate('/login');
      await apiClient.post('/api/movein/book', { slotId, tenantName: user?.name || 'Tenant' });
      alert('Booked!');
      fetchSlots();
    } catch (e) { alert(e.response?.data?.error || e.message); }
  }

  return (
    <Container maxWidth="sm" sx={{ py: 4 }}>
      <Paper sx={{ p: 3 }}>
        <Typography variant="h5" sx={{ mb: 2 }}>Move-in Scheduler</Typography>
        <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
          <TextField
            fullWidth
            size="small"
            label="Listing ID"
            value={listingId}
            onChange={(e) => setListingId(e.target.value)}
          />
          <Button variant="contained" onClick={fetchSlots} disabled={!listingId}>Load slots</Button>
        </Box>
        {loading && <CircularProgress size={24} />}
        <List>
          {slots.map(({ slot, booked }) => (
            <ListItem
              key={slot._id}
              divider
              secondaryAction={
                <Button size="small" variant="outlined" disabled={booked >= slot.capacity} onClick={() => book(slot._id)}>
                  Book
                </Button>
              }
            >
              <ListItemText
                primary={`${new Date(slot.start).toLocaleString()} - ${new Date(slot.end).toLocaleString()}`}
                secondary={`Booked: ${booked} / ${slot.capacity}`}
              />
            </ListItem>
          ))}
        </List>
        {!loading && listingId && slots.length === 0 && (
          <Typography color="text.secondary">No move-in slots available for this listing yet.</Typography>
        )}
      </Paper>
    </Container>
  );
}
