import { createSlice } from '@reduxjs/toolkit';

const initialState = {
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
};

const productSlice = createSlice({
  name: 'products',
  initialState,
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

export const { selectProduct, addToCart, removeFromCart, updateQuantity } = productSlice.actions;
export default productSlice.reducer;
