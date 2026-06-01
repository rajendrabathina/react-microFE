import React from 'react';
import SafeLink from './SafeLink';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-section">
          <h3>About</h3>
          <p>
            This is a sample micro frontend application demonstrating the power
            of Module Federation with React and Redux.
          </p>
        </div>

        <div className="footer-section">
          <h3>Quick Links</h3>
          <ul>
            <li><SafeLink to="/dashboard">Dashboard</SafeLink></li>
            <li><SafeLink to="/products">Products</SafeLink></li>
            <li><SafeLink to="/payment">Payment</SafeLink></li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Contact</h3>
          <ul>
            <li>Email: info@microfe-app.com</li>
            <li>Phone: (123) 456-7890</li>
            <li>Address: 123 Tech Street, Silicon Valley</li>
          </ul>
        </div>

        <div className="footer-section">
          <h3>Follow Us</h3>
          <div className="social-links">
            <a href="#" aria-label="Facebook">📘</a>
            <a href="#" aria-label="Twitter">🐦</a>
            <a href="#" aria-label="LinkedIn">💼</a>
            <a href="#" aria-label="GitHub">🐙</a>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <p>&copy; {currentYear} MicroFE App. All rights reserved.</p>
      </div>
    </footer>
  );
};

export default Footer;
