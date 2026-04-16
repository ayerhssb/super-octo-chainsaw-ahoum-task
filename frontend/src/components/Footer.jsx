import React from 'react';

const Footer = () => {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-brand">
          <h2 className="logo-text">Ahoum</h2>
          <p>Elevating spiritual tech to transform lives.</p>
        </div>
        <div className="footer-links">
          <div className="footer-col">
            <h4>Explore</h4>
            <ul>
              <li><a href="/">Catalog</a></li>
              <li><a href="/mentors">Mentors</a></li>
              <li><a href="/workshops">Workshops</a></li>
            </ul>
          </div>
          <div className="footer-col">
            <h4>Support</h4>
            <ul>
              <li><a href="/help">Help Center</a></li>
              <li><a href="/privacy">Privacy Policy</a></li>
              <li><a href="/terms">Terms of Service</a></li>
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; {new Date().getFullYear()} Ahoum SpiritualTech. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
