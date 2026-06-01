import { configureStore, createSlice } from '@reduxjs/toolkit';
import authReducer, { login, logout } from './features/authSlice';

// Product slice for container
const productSlice = createSlice({
  name: 'products',
  initialState: {
    items: [
      {
        id: 1,
        name: 'Wireless Headphones',
        price: 99.99,
        category: 'Electronics',
        image: '🎧',
        description: 'High-quality wireless headphones with noise cancellation',
        stock: 45,
      },
      {
        id: 2,
        name: 'Smart Watch',
        price: 249.99,
        category: 'Electronics',
        image: '⌚',
        description: 'Feature-rich smartwatch with health tracking',
        stock: 30,
      },
      {
        id: 3,
        name: 'Laptop Backpack',
        price: 49.99,
        category: 'Accessories',
        image: '🎒',
        description: 'Durable backpack with multiple compartments',
        stock: 100,
      },
      {
        id: 4,
        name: 'USB-C Hub',
        price: 39.99,
        category: 'Electronics',
        image: '🔌',
        description: 'Multi-port USB-C hub with HDMI and USB 3.0',
        stock: 75,
      },
      {
        id: 5,
        name: 'Mechanical Keyboard',
        price: 129.99,
        category: 'Electronics',
        image: '⌨️',
        description: 'RGB mechanical keyboard with blue switches',
        stock: 20,
      },
      {
        id: 6,
        name: 'Wireless Mouse',
        price: 29.99,
        category: 'Electronics',
        image: '🖱️',
        description: 'Ergonomic wireless mouse with precision tracking',
        stock: 150,
      },
    ],
    selectedProduct: null,
    cart: [],
  },
  reducers: {
    selectProduct: (state, action) => {
      state.selectedProduct = state.items.find(item => item.id === action.payload);
    },
    addToCart: (state, action) => {
      const existingItem = state.cart.find(item => item.id === action.payload.id);
      if (existingItem) {
        existingItem.quantity += 1;
      } else {
        state.cart.push({ ...action.payload, quantity: 1 });
      }
    },
    removeFromCart: (state, action) => {
      state.cart = state.cart.filter(item => item.id !== action.payload);
    },
    updateQuantity: (state, action) => {
      const item = state.cart.find(item => item.id === action.payload.id);
      if (item) {
        item.quantity = action.payload.quantity;
      }
    },
  },
});

// Dashboard slice for container
const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState: {
    stats: {
      totalSales: 125430,
      totalOrders: 1250,
      totalProducts: 450,
      activeUsers: 892,
    },
    recentOrders: [
      { id: 1, customer: 'John Doe', amount: 125.50, status: 'Delivered', date: '2024-01-15' },
      { id: 2, customer: 'Jane Smith', amount: 89.99, status: 'Processing', date: '2024-01-15' },
      { id: 3, customer: 'Bob Johnson', amount: 250.00, status: 'Shipped', date: '2024-01-14' },
      { id: 4, customer: 'Alice Brown', amount: 45.25, status: 'Delivered', date: '2024-01-14' },
      { id: 5, customer: 'Charlie Wilson', amount: 199.99, status: 'Processing', date: '2024-01-13' },
    ],
    salesData: [
      { month: 'Jan', sales: 12000 },
      { month: 'Feb', sales: 15000 },
      { month: 'Mar', sales: 18000 },
      { month: 'Apr', sales: 22000 },
      { month: 'May', sales: 25000 },
      { month: 'Jun', sales: 28000 },
    ],
  },
  reducers: {},
});

// Payment slice for container
const paymentSlice = createSlice({
  name: 'payment',
  initialState: {
    paymentMethods: [
      { id: 1, type: 'Credit Card', last4: '4242', expiry: '12/25', isDefault: true },
      { id: 2, type: 'PayPal', email: 'user@example.com', isDefault: false },
      { id: 3, type: 'Bank Account', last4: '1234', isDefault: false },
    ],
    transactions: [
      { id: 1, date: '2024-01-15', amount: 125.50, method: 'Credit Card', status: 'Completed' },
      { id: 2, date: '2024-01-10', amount: 89.99, method: 'PayPal', status: 'Completed' },
      { id: 3, date: '2024-01-05', amount: 250.00, method: 'Credit Card', status: 'Pending' },
    ],
    processing: false,
  },
  reducers: {
    processPayment: (state) => {
      state.processing = true;
    },
    paymentComplete: (state) => {
      state.processing = false;
    },
  },
});

export const store = configureStore({
  reducer: {
    auth: authReducer,
    products: productSlice.reducer,
    dashboard: dashboardSlice.reducer,
    payment: paymentSlice.reducer,
  },
});

// Export action creators
export { login, logout };
export const { selectProduct, addToCart, removeFromCart, updateQuantity } = productSlice.actions;
