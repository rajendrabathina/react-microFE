import React, { Suspense, lazy, useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import './App.css';

// Lazy load micro frontends
const Header = lazy(() => import('layout/Header'));
const Footer = lazy(() => import('layout/Footer'));
const Dashboard = lazy(() => import('dashboard/Dashboard'));
const ProductList = lazy(() => import('product/ProductList'));
const ProductDetail = lazy(() => import('product/ProductDetail'));
const Login = lazy(() => import('login/Login'));
const Payment = lazy(() => import('payment/Payment'));

const Loading = () => (
  <div className="loading">Loading...</div>
);

const ProtectedRoute = ({ children }) => {
  // Initialize from window.containerStore immediately, BEFORE first render
  const getInitialAuth = () => {
    if (window.containerStore) {
      const state = window.containerStore.getState();
      console.log('ProtectedRoute: Initializing from container store:', state.auth);
      return state.auth || { isAuthenticated: false, user: null };
    }
    console.log('ProtectedRoute: No container store found, defaulting to not authenticated');
    return { isAuthenticated: false, user: null };
  };
  
  const [authState, setAuthState] = useState(getInitialAuth);
  
  useEffect(() => {
    console.log('ProtectedRoute: useEffect running, setting up subscription');
    
    if (!window.containerStore) {
      console.log('ProtectedRoute: No container store available');
      return;
    }
    
    // Subscribe to store changes
    const updateAuth = () => {
      const state = window.containerStore.getState();
      console.log('ProtectedRoute: Store subscription fired, new auth state:', state.auth);
      setAuthState(state.auth);
    };
    
    // Call updateAuth immediately to sync with current state
    updateAuth();
    
    // Subscribe to future changes
    const unsubscribe = window.containerStore.subscribe(updateAuth);
    console.log('ProtectedRoute: Subscribed to container store');
    
    return () => {
      console.log('ProtectedRoute: Unsubscribing from container store');
      unsubscribe();
    };
  }, []);
  
  const isAuthenticated = authState?.isAuthenticated || false;
  console.log('ProtectedRoute RENDER - isAuthenticated:', isAuthenticated, 'Full authState:', authState);
  
  if (!isAuthenticated) {
    console.log('ProtectedRoute: ❌ REDIRECTING to login - not authenticated');
    return <Navigate to="/login" replace />;
  }
  
  console.log('ProtectedRoute: ✅ RENDERING protected content');
  return children;
};

function App() {
  return (
    <Router>
      <div className="app">
        <Suspense fallback={<Loading />}>
          <Header />
        </Suspense>
        
        <main className="main-content">
          <Suspense fallback={<Loading />}>
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Dashboard />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products"
                element={
                  <ProtectedRoute>
                    <ProductList />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/products/:id"
                element={
                  <ProtectedRoute>
                    <ProductDetail />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/payment"
                element={
                  <ProtectedRoute>
                    <Payment />
                  </ProtectedRoute>
                }
              />
              <Route path="/" element={<Navigate to="/login" />} />
            </Routes>
          </Suspense>
        </main>
        
        <Suspense fallback={<Loading />}>
          <Footer />
        </Suspense>
      </div>
    </Router>
  );
}

export default App;
