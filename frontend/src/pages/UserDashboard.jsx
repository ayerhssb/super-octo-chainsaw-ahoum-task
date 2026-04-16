import React, { useState, useEffect } from 'react';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import BookingCard from '../components/BookingCard';
import { toast } from 'react-hot-toast';

const UserDashboard = () => {
  const { user } = useAuth();
  const [activeBookings, setActiveBookings] = useState([]);
  const [pastBookings, setPastBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    try {
      const [activeRes, pastRes] = await Promise.all([
        api.get('/api/bookings/active/'),
        api.get('/api/bookings/past/')
      ]);
      setActiveBookings(activeRes.data);
      setPastBookings(pastRes.data);
    } catch (error) {
      toast.error('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const cancelBooking = async (booking) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.post(`/api/bookings/${booking.id}/cancel/`);
      toast.success('Booking cancelled');
      fetchBookings();
    } catch (error) {
      toast.error('Failed to cancel booking');
    }
  };

  return (
    <div className="dashboard-page container animate-fade">
      <header className="dashboard-header">
        <h1>My Bookings</h1>
        <p>Manage your upcoming sessions and view your history.</p>
      </header>

      {loading ? (
        <div className="loading-state">Loading booking history...</div>
      ) : (
        <div className="dashboard-content">
          <section className="booking-section">
            <h2 className="text-gold">Upcoming Sessions</h2>
            {activeBookings.length > 0 ? (
              <div className="bookings-grid">
                {activeBookings.map(b => (
                  <BookingCard key={b.id} booking={b} onAction={cancelBooking} />
                ))}
              </div>
            ) : (
              <div className="empty-state glass">
                <p>No active sessions. Start exploring!</p>
              </div>
            )}
          </section>

          <section className="booking-section mt-5">
            <h2 className="text-muted">Past & Cancelled</h2>
            {pastBookings.length > 0 ? (
              <div className="bookings-grid">
                {pastBookings.map(b => (
                  <BookingCard key={b.id} booking={b} />
                ))}
              </div>
            ) : (
              <p className="text-muted">No past activities.</p>
            )}
          </section>
        </div>
      )}
    </div>
  );
};

export default UserDashboard;
