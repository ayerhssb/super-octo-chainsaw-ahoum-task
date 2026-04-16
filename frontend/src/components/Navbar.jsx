import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FaUserCircle, FaBars, FaTimes } from 'react-icons/fa';

const Navbar = () => {
  const { user, logout } = useAuth();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
    setIsMenuOpen(false);
  };

  return (
    <nav className={`navbar ${isScrolled ? 'scrolled' : ''}`}>
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <span className="logo-text">Ahoum</span>
        </Link>

        {/* Desktop Menu */}
        <div className="nav-links">
          <Link to="/">Catalog</Link>
          {user ? (
            <>
              <Link to="/dashboard">Bookings</Link>
              {user.role === 'creator' && <Link to="/creator">Creator Hub</Link>}
              <div className="nav-profile">
                <Link to="/profile" className="profile-btn">
                  {user.avatar ? (
                    <img src={user.avatar} alt="Profile" className="nav-avatar" />
                  ) : (
                    <FaUserCircle size={28} />
                  )}
                </Link>
                <button onClick={handleLogout} className="logout-btn">Logout</button>
              </div>
            </>
          ) : (
            <Link to="/login" className="btn-gold nav-cta">Join Now</Link>
          )}
        </div>

        {/* Mobile Toggle */}
        <button className="mobile-toggle" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <FaTimes size={24} /> : <FaBars size={24} />}
        </button>

        {/* Mobile Menu */}
        <div className={`mobile-menu ${isMenuOpen ? 'open' : ''}`}>
          <Link to="/" onClick={() => setIsMenuOpen(false)}>Catalog</Link>
          {user ? (
            <>
              <Link to="/dashboard" onClick={() => setIsMenuOpen(false)}>Bookings</Link>
              {user.role === 'creator' && <Link to="/creator" onClick={() => setIsMenuOpen(false)}>Creator Hub</Link>}
              <Link to="/profile" onClick={() => setIsMenuOpen(false)}>Profile</Link>
              <button onClick={handleLogout} className="logout-btn-mobile">Logout</button>
            </>
          ) : (
            <Link to="/login" className="btn-gold" onClick={() => setIsMenuOpen(false)}>Join Now</Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
