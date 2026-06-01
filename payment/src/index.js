import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import paymentReducer from './features/paymentSlice';
import Payment from './Payment';

const store = configureStore({
  reducer: {
    payment: paymentReducer,
  },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <Payment />
    </Provider>
  </React.StrictMode>
);
