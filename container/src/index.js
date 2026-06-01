import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store, login, logout } from './store';
import App from './App';
import './index.css';

// Expose auth actions and store globally for micro frontends
window.authActions = { login, logout };
window.containerStore = store;

console.log('Container: Initial store state:', store.getState().auth);

// Debug: Log store state changes
store.subscribe(() => {
  const authState = store.getState().auth;
  console.log('Container store updated:', authState);
  console.trace('Store update trace'); // This will show us WHO called the update
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
