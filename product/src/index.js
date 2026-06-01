import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import productReducer from './features/productSlice';
import ProductList from './ProductList';

const store = configureStore({
  reducer: {
    products: productReducer,
  },
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <Provider store={store}>
        <ProductList />
      </Provider>
    </BrowserRouter>
  </React.StrictMode>
);
