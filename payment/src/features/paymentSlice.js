import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  paymentMethods: [
    { id: 1, type: 'credit-card', last4: '4242', brand: 'Visa', isDefault: true },
    { id: 2, type: 'credit-card', last4: '5555', brand: 'Mastercard', isDefault: false },
  ],
  transactions: [
    {
      id: 1,
      date: '2026-05-28',
      amount: 299.99,
      status: 'completed',
      description: 'Wireless Headphones',
    },
    {
      id: 2,
      date: '2026-05-25',
      amount: 149.99,
      status: 'completed',
      description: 'USB-C Hub',
    },
    {
      id: 3,
      date: '2026-05-20',
      amount: 599.99,
      status: 'pending',
      description: 'Smart Watch',
    },
  ],
  currentPayment: null,
  processing: false,
  error: null,
};

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    setCurrentPayment: (state, action) => {
      state.currentPayment = action.payload;
    },
    processPaymentStart: (state) => {
      state.processing = true;
      state.error = null;
    },
    processPaymentSuccess: (state, action) => {
      state.processing = false;
      state.transactions.unshift(action.payload);
      state.currentPayment = null;
    },
    processPaymentFailure: (state, action) => {
      state.processing = false;
      state.error = action.payload;
    },
    addPaymentMethod: (state, action) => {
      state.paymentMethods.push(action.payload);
    },
    removePaymentMethod: (state, action) => {
      state.paymentMethods = state.paymentMethods.filter(
        (method) => method.id !== action.payload
      );
    },
    setDefaultPaymentMethod: (state, action) => {
      state.paymentMethods = state.paymentMethods.map((method) => ({
        ...method,
        isDefault: method.id === action.payload,
      }));
    },
  },
});

export const {
  setCurrentPayment,
  processPaymentStart,
  processPaymentSuccess,
  processPaymentFailure,
  addPaymentMethod,
  removePaymentMethod,
  setDefaultPaymentMethod,
} = paymentSlice.actions;

export default paymentSlice.reducer;
