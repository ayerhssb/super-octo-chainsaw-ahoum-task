import React, { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { FaCheckCircle } from 'react-icons/fa';

const PaymentSuccess = () => {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const bookingId = params.get('booking_id');

  useEffect(() => {
    if (bookingId) {
      verifyPayment();
    }
  }, [bookingId]);

  const verifyPayment = async () => {
    try {
      await api.post('/api/payments/verify-payment/', { booking_id: bookingId });
    } catch (error) {
      console.error('Payment verification failed:', error);
    }
  };

  return (
    <div className="status-page container auth-container">
      <div className="status-card glass animate-fade text-center">
        <FaCheckCircle className="text-gold status-large-icon" />
        <h1>Payment Successful!</h1>
        <p>Your session booking is now confirmed. We've sent the details to your email.</p>
        <div className="mt-5">
          <button className="btn-gold" onClick={() => navigate('/dashboard')}>
            Go to My Bookings
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentSuccess;
