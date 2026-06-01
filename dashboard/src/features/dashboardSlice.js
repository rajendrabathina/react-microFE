import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  stats: {
    totalSales: 45231,
    totalOrders: 1234,
    totalProducts: 567,
    activeUsers: 892,
  },
  recentOrders: [
    { id: 1, customer: 'John Doe', amount: 299.99, status: 'Completed' },
    { id: 2, customer: 'Jane Smith', amount: 149.99, status: 'Pending' },
    { id: 3, customer: 'Bob Johnson', amount: 599.99, status: 'Completed' },
    { id: 4, customer: 'Alice Brown', amount: 89.99, status: 'Processing' },
  ],
  salesData: [
    { month: 'Jan', sales: 4000 },
    { month: 'Feb', sales: 3000 },
    { month: 'Mar', sales: 5000 },
    { month: 'Apr', sales: 4500 },
    { month: 'May', sales: 6000 },
    { month: 'Jun', sales: 5500 },
  ],
};

const dashboardSlice = createSlice({
  name: 'dashboard',
  initialState,
  reducers: {
    updateStats: (state, action) => {
      state.stats = { ...state.stats, ...action.payload };
    },
  },
});

export const { updateStats } = dashboardSlice.actions;
export default dashboardSlice.reducer;
