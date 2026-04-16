import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTimesCircle } from 'react-icons/fa';

const PaymentCancel = () => {
  const navigate = useNavigate();

  return (
    <div className="status-page container auth-container">
      <div className="status-card glass animate-fade text-center">
        <FaTimesCircle className="text-danger status-large-icon" />
        <h1>Payment Cancelled</h1>
        <p>The checkout process was cancelled. No charges were made.</p>
        <div className="mt-5">
          <button className="btn-outline" onClick={() => navigate('/')}>
            Back to Catalog
          </button>
        </div>
      </div>
    </div>
  );
};

export default PaymentCancel;
