import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';
import { FaRegClock, FaCalendarAlt, FaMapMarkerAlt, FaUser, FaQuoteLeft } from 'react-icons/fa';

const SessionDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(false);

  useEffect(() => {
    const fetchSession = async () => {
      try {
        const response = await api.get(`/api/sessions/${id}/`);
        setSession(response.data);
      } catch (error) {
        toast.error('Session not found');
        navigate('/');
      } finally {
        setLoading(false);
      }
    };
    fetchSession();
  }, [id, navigate]);

  const handleBooking = async () => {
    if (!user) {
      toast.error('Please login to book a session');
      navigate('/login');
      return;
    }

    setBooking(true);
    try {
      const response = await api.post('/api/bookings/', { session: id });
      
      if (response.data.status === 'confirmed' && response.data.payment_status === 'free') {
        toast.success('Session booked successfully!');
        navigate('/dashboard');
      } else {
        // Create stripe checkout session
        const checkoutResp = await api.post('/api/payments/create-checkout/', { 
          booking_id: response.data.id 
        });
        window.location.href = checkoutResp.data.checkout_url;
      }
    } catch (error) {
      const msg = error.response?.data?.detail || 'Failed to book session';
      toast.error(msg);
    } finally {
      setBooking(false);
    }
  };

  if (loading) return <div className="loading-page"><div className="spinner"></div></div>;
  if (!session) return null;

  return (
    <div className="session-detail-page container">
      <div className="detail-layout">
        <div className="detail-main animate-fade">
          <div className="detail-image-wrap glass">
            <img src={session.image || 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?ixlib=rb-4.0.3&auto=format&fit=crop&w=1200&q=80'} alt={session.title} />
            <div className="detail-badge">{session.category}</div>
          </div>
          
          <div className="detail-content">
            <h1>{session.title}</h1>
            <div className="meta-row">
              <span><FaCalendarAlt /> {session.date}</span>
              <span><FaRegClock /> {session.time} ({session.duration} min)</span>
              <span><FaMapMarkerAlt /> {session.location}</span>
            </div>
            
            <div className="description-section glass">
              <h3>About this Session</h3>
              <p>{session.description}</p>
            </div>
          </div>
        </div>

        <aside className="detail-sidebar animate-fade">
          <div className="booking-card-fixed glass">
            <div className="price-tag">
              {parseFloat(session.price) === 0 ? 'Free Session' : `$${session.price}`}
            </div>
            <div className="availability">
              <FaUser /> {session.available_spots} spots remaining
            </div>
            <button 
              className="btn-gold block mt-4" 
              onClick={handleBooking}
              disabled={booking || session.available_spots === 0}
            >
              {booking ? 'Processing...' : session.available_spots === 0 ? 'Sold Out' : 'Book Session Now'}
            </button>
            <p className="secure-text">Secure Checkout via Stripe</p>
          </div>

          <div className="creator-card glass">
            <div className="creator-header">
              <img src={session.creator_details?.avatar || 'https://via.placeholder.com/50'} alt="Creator" />
              <div>
                <h4>{session.creator_details?.username}</h4>
                <p>Creator / Guide</p>
              </div>
            </div>
            {session.creator_details?.bio && (
              <div className="creator-bio">
                <FaQuoteLeft />
                <p>{session.creator_details.bio}</p>
              </div>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default SessionDetail;
