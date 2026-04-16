import React, { useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { toast } from 'react-hot-toast';

const AuthCallback = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const access = params.get('access');
    const refresh = params.get('refresh');

    if (access && refresh) {
      login({ access, refresh });
      toast.success('Successfully logged in!');
      navigate('/');
    } else {
      toast.error('Authentication failed. Please try again.');
      navigate('/login');
    }
  }, [location, login, navigate]);

  return (
    <div className="callback-container auth-container">
      <div className="glass loading-card">
        <div className="spinner"></div>
        <p>Authenticating your profile...</p>
      </div>
    </div>
  );
};

export default AuthCallback;
