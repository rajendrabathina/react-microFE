import React from 'react';
import { Link, useLocation } from 'react-router-dom';

// Safe Link component that works both inside and outside Router context
const SafeLink = ({ to, children, className, ...props }) => {
  let isInRouter = true;
  
  try {
    // Try to use router hook - if it fails, we're not in a router
    useLocation();
  } catch (e) {
    isInRouter = false;
  }

  if (!isInRouter) {
    // If not in router context, use a regular anchor or button
    if (className && className.includes('btn')) {
      return (
        <button className={className} {...props}>
          {children}
        </button>
      );
    }
    return (
      <a href={to} className={className} {...props}>
        {children}
      </a>
    );
  }

  return (
    <Link to={to} className={className} {...props}>
      {children}
    </Link>
  );
};

export default SafeLink;
