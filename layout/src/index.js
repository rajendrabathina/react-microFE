import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import Header from './Header';
import Footer from './Footer';

// Simple auth slice for standalone mode
const authSlice = createSlice({
  name: 'auth',
  initialState: {
    isAuthenticated: false,
    user: null,
  },
  reducers: {
    login: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
    },
  },
});

const store = configureStore({
  reducer: {
    auth: authSlice.reducer,
  },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <div>
          <Header />
          <div style={{ padding: '20px', minHeight: '300px' }}>
            <h2>Layout Module - Standalone View</h2>
            <p>This module provides Header and Footer components to other micro frontends.</p>
          </div>
          <Footer />
        </div>
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
