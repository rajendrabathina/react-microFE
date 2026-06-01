import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  let navigate;
  try {
    navigate = useNavigate();
  } catch (e) {
    navigate = () => {};
  }

  const validateForm = () => {
    const newErrors = {};

    if (!email) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!password) {
      newErrors.password = 'Password is required';
    } else if (password.length < 6) {
      newErrors.password = 'Password must be at least 6 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    if (validateForm()) {
      // Validate credentials
      if (email === 'demo@example.com' && password === 'demo123') {
        // Authentication successful
        const user = {
          id: 1,
          name: email.split('@')[0],
          email: email,
        };

        console.log('Login: Attempting login with user:', user);
        
        // Use container store if available, otherwise use local store
        if (window.containerStore && window.authActions) {
          console.log('Login: Using container store');
          window.containerStore.dispatch(window.authActions.login(user));
          console.log('Login: Auth state after dispatch:', window.containerStore.getState().auth);
        } else {
          console.log('Login: Using local store');
          dispatch({ type: 'auth/login', payload: user });
        }
        
        // Clear any previous errors
        setErrors({});
        
        // Use setTimeout to ensure state update is processed
        setTimeout(() => {
          console.log('Login: Navigating to dashboard');
          console.log('Login: Current container store state:', window.containerStore?.getState().auth);
          if (navigate) {
            navigate('/dashboard', { replace: true });
          }
        }, 100);
      } else {
        // Authentication failed - stay on login page with error
        setErrors({
          auth: 'Invalid email or password. Please try again.'
        });
      }
    }
  };

  const handleDemoLogin = () => {
    setEmail('demo@example.com');
    setPassword('demo123');
    
    const user = {
      id: 1,
      name: 'Demo User',
      email: 'demo@example.com',
    };

    console.log('Demo Login: Attempting login with user:', user);
    
    // Use container store if available, otherwise use local store
    if (window.containerStore && window.authActions) {
      console.log('Demo Login: Using container store');
      window.containerStore.dispatch(window.authActions.login(user));
      console.log('Demo Login: Auth state after dispatch:', window.containerStore.getState().auth);
    } else {
      console.log('Demo Login: Using local store');
      dispatch({ type: 'auth/login', payload: user });
    }
    
    // Use setTimeout to ensure state update is processed
    setTimeout(() => {
      console.log('Demo Login: Navigating to dashboard');
      console.log('Demo Login: Current container store state:', window.containerStore?.getState().auth);
      if (navigate) {
        navigate('/dashboard', { replace: true });
      }
    }, 100);
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h1>🚀 Welcome Back</h1>
          <p>Login to your MicroFE account</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {errors.auth && (
            <div className="error-message auth-error">
              {errors.auth}
            </div>
          )}
          
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={errors.email ? 'error' : ''}
              placeholder="Enter your email"
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>

          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className={errors.password ? 'error' : ''}
              placeholder="Enter your password"
            />
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>

          <div className="form-options">
            <label className="remember-me">
              <input type="checkbox" />
              <span>Remember me</span>
            </label>
            <a href="#" className="forgot-password">Forgot password?</a>
          </div>

          <button type="submit" className="login-button">
            Login
          </button>

          <button type="button" className="demo-button" onClick={handleDemoLogin}>
            Try Demo Login
          </button>
        </form>

        <div className="login-footer">
          <p>Don't have an account? <a href="#">Sign up</a></p>
        </div>

        <div className="demo-credentials">
          <h4>Demo Credentials:</h4>
          <p>Email: demo@example.com</p>
          <p>Password: demo123</p>
        </div>
      </div>
    </div>
  );
};

export default Login;
