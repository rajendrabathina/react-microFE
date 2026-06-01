import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import SafeLink from './SafeLink';
import './Header.css';

const Header = () => {
  // Use container store if available, otherwise use local store
  const [authState, setAuthState] = useState({ isAuthenticated: false, user: null });
  
  const localIsAuthenticated = useSelector((state) => state.auth?.isAuthenticated);
  const localUser = useSelector((state) => state.auth?.user);
  const dispatch = useDispatch();
  
  useEffect(() => {
    if (window.containerStore) {
      // Read from container store
      const updateAuth = () => {
        const state = window.containerStore.getState();
        setAuthState({
          isAuthenticated: state.auth?.isAuthenticated || false,
          user: state.auth?.user || null
        });
      };
      
      // Initial read
      updateAuth();
      
      // Subscribe to changes
      const unsubscribe = window.containerStore.subscribe(updateAuth);
      return unsubscribe;
    } else {
      // Use local store
      setAuthState({ isAuthenticated: localIsAuthenticated, user: localUser });
    }
  }, [localIsAuthenticated, localUser]);
  
  const { isAuthenticated, user } = authState;
  
  let navigate;
  try {
    navigate = useNavigate();
  } catch (e) {
    navigate = () => {};
  }

  const handleLogout = () => {
    // Use container store if available, otherwise use local store
    if (window.containerStore && window.authActions) {
      window.containerStore.dispatch(window.authActions.logout());
    } else if (window.authActions) {
      dispatch(window.authActions.logout());
    } else {
      dispatch({ type: 'auth/logout' });
    }
    if (navigate) {
      navigate('/login');
    }
  };

  return (
    <header className="header">
      <div className="header-container">
        <div className="logo">
          <SafeLink to="/dashboard">🚀 MicroFE App</SafeLink>
        </div>

        <nav className="nav-menu">
          {isAuthenticated ? (
            <>
              <SafeLink to="/dashboard" className="nav-link">Dashboard</SafeLink>
              <SafeLink to="/products" className="nav-link">Products</SafeLink>
              <SafeLink to="/payment" className="nav-link">Payment</SafeLink>
            </>
          ) : (
            <SafeLink to="/login" className="nav-link">Login</SafeLink>
          )}
        </nav>

        <div className="user-section">
          {isAuthenticated ? (
            <>
              <span className="user-name">👤 {user?.name || 'User'}</span>
              <button onClick={handleLogout} className="logout-btn">
                Logout
              </button>
            </>
          ) : (
            <SafeLink to="/login" className="login-btn">Login</SafeLink>
          )}
        </div>
      </div>
    </header>
  );
};

export default Header;
