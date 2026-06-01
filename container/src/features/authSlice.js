import { createSlice } from '@reduxjs/toolkit';

// Load initial state from localStorage
const loadAuthState = () => {
  try {
    const serialized = localStorage.getItem('authState');
    if (serialized) {
      const parsed = JSON.parse(serialized);
      console.log('authSlice: Loaded from localStorage:', parsed);
      return parsed;
    }
  } catch (err) {
    console.error('authSlice: Error loading from localStorage:', err);
  }
  console.log('authSlice: Using default initial state');
  return {
    isAuthenticated: false,
    user: null,
  };
};

const initialState = loadAuthState();

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    login: (state, action) => {
      state.isAuthenticated = true;
      state.user = action.payload;
      // Persist to localStorage
      try {
        localStorage.setItem('authState', JSON.stringify({
          isAuthenticated: true,
          user: action.payload
        }));
        console.log('authSlice: Saved to localStorage:', action.payload);
      } catch (err) {
        console.error('authSlice: Error saving to localStorage:', err);
      }
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      // Clear from localStorage
      try {
        localStorage.removeItem('authState');
        console.log('authSlice: Cleared from localStorage');
      } catch (err) {
        console.error('authSlice: Error clearing localStorage:', err);
      }
    },
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
