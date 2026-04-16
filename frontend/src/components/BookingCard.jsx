import React from 'react';
import { FaCheckCircle, FaClock, FaTimesCircle } from 'react-icons/fa';

const BookingCard = ({ booking, onAction }) => {
  const { session_details, status, payment_status, amount_paid, booked_at } = booking;

  const getStatusIcon = () => {
    switch (status) {
      case 'confirmed': return <FaCheckCircle className="status-confirmed" />;
      case 'pending': return <FaClock className="status-pending" />;
      case 'cancelled': return <FaTimesCircle className="status-cancelled" />;
      default: return null;
    }
  };

  return (
    <div className="booking-card glass-blue">
      <div className="booking-header">
        <h4 className="booking-title">{session_details.title}</h4>
        <div className="booking-status">
          {getStatusIcon()}
          <span className={`status-text ${status}`}>{status}</span>
        </div>
      </div>
      
      <div className="booking-body">
        <p><strong>Date:</strong> {session_details.date} at {session_details.time}</p>
        <p><strong>Category:</strong> {session_details.category}</p>
        <p><strong>Payment:</strong> <span className={payment_status}>{payment_status}</span> (${amount_paid})</p>
        <p className="booking-date">Booked on {new Date(booked_at).toLocaleDateString()}</p>
      </div>

      <div className="booking-actions">
        {status !== 'cancelled' && (
          <button onClick={() => onAction(booking)} className="btn-outline-sm danger">
            Cancel Booking
          </button>
        )}
        {status === 'pending' && payment_status === 'unpaid' && (
          <button onClick={() => window.location.href=`/payment/checkout?booking_id=${booking.id}`} className="btn-gold-sm">
            Pay Now
          </button>
        )}
      </div>
    </div>
  );
};

export default BookingCard;
