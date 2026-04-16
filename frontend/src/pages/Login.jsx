import React from 'react';
import { FaGithub } from 'react-icons/fa';

const Login = () => {
  const handleGitHubLogin = () => {
    // Redirect to backend GitHub OAuth URL
    window.location.href = 'http://localhost/auth/github/login/';
  };

  return (
    <div className="auth-container">
      <div className="auth-card glass animate-fade">
        <div className="auth-header">
          <h1 className="logo-text">Ahoum</h1>
          <h2>Welcome back</h2>
          <p>Join our spiritual marketplace and start your journey today.</p>
        </div>

        <div className="auth-body">
          <button onClick={handleGitHubLogin} className="github-btn">
            <FaGithub size={24} />
            <span>Continue with GitHub</span>
          </button>
        </div>

        <div className="auth-footer">
          <p>By continuing, you agree to our Terms of Service.</p>
        </div>
      </div>
      
      {/* Decorative Orbs */}
      <div className="bg-orb orb-1"></div>
      <div className="bg-orb orb-2"></div>
    </div>
  );
};

export default Login;
