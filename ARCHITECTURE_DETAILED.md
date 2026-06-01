# Micro Frontend Application - Complete Architecture & Flow Documentation

## 📋 Table of Contents
- [Overview](#overview)
- [Architecture Diagram](#architecture-diagram)
- [Module Structure](#module-structure)
- [Authentication Flow](#authentication-flow)
- [Redux State Management](#redux-state-management)
- [Module Federation Setup](#module-federation-setup)
- [Data Flow](#data-flow)
- [Key Technical Decisions](#key-technical-decisions)
- [Running the Application](#running-the-application)
- [Troubleshooting](#troubleshooting)

---

## Overview

This is a **Micro Frontend Application** built with React, Redux Toolkit, and Webpack Module Federation. The application demonstrates how to build scalable, independently deployable frontend modules that work together as a cohesive application.

### Tech Stack
- **React 18.2.0** - UI library
- **Redux Toolkit 2.0+** - State management  
- **React Router DOM 6.20.0** - Client-side routing
- **Webpack 5** with Module Federation - Micro frontend orchestration
- **Recharts 2.10.3** - Data visualization
- **localStorage** - Authentication persistence

### Port Configuration
- **Container** (Host): `http://localhost:3010`
- **Dashboard**: `http://localhost:3001`
- **Product**: `http://localhost:3002`
- **Layout**: `http://localhost:3003`
- **Login**: `http://localhost:3004`
- **Payment**: `http://localhost:3005`

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    CONTAINER (Port 3010)                        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │            Redux Store (Centralized)                     │  │
│  │  - auth (localStorage persisted)                         │  │
│  │  - products (6 items, cart, selected)                    │  │
│  │  - dashboard (stats, orders, sales data)                 │  │
│  │  - payment (methods, transactions)                       │  │
│  └──────────────────────────────────────────────────────────┘  │
│                            ▲                                    │
│                            │ dispatch/useSelector               │
│  ┌─────────────────────────┴────────────────────────────────┐  │
│  │              React Router (BrowserRouter)                │  │
│  │                                                          │  │
│  │  /login        →  Login Component (remote)              │  │
│  │  /dashboard    →  Dashboard Component (remote)          │  │
│  │  /products     →  ProductList Component (remote)        │  │
│  │  /products/:id →  ProductDetail Component (remote)      │  │
│  │  /payment      →  Payment Component (remote)            │  │
│  └──────────────────────────────────────────────────────────┘  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │         Layout Components (always loaded)                │  │
│  │  - Header (remote from layout:3003)                      │  │
│  │  - Footer (remote from layout:3003)                      │  │
│  └──────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
                            │
                            │ Module Federation
                            │ (Runtime loading)
         ┌──────────────────┼──────────────────┐
         │                  │                  │
    ┌────▼─────┐      ┌────▼─────┐      ┌────▼─────┐
    │ DASHBOARD│      │ PRODUCT  │      │  LOGIN   │
    │  :3001   │      │  :3002   │      │  :3004   │
    └──────────┘      └──────────┘      └──────────┘
         │                  │                  │
    ┌────▼─────┐      ┌────▼─────┐            │
    │  LAYOUT  │      │ PAYMENT  │            │
    │  :3003   │      │  :3005   │            │
    └──────────┘      └──────────┘            │
         │                                     │
         └─────────────────┬───────────────────┘
                           │
                  Standalone Mode Support
               (Each can run independently)
```

---

## Module Structure

### 1. Container Module (Host Application)
**Location**: `container/`  
**Port**: 3010  
**Responsibility**: Shell application that orchestrates all micro frontends

**Key Files**:
- `src/App.jsx` - Main routing logic with ProtectedRoute
- `src/store.js` - **Centralized Redux store** with all reducers
- `src/features/authSlice.js` - Authentication reducer with localStorage
- `src/index.js` - App entry point, exposes `window.containerStore` and `window.authActions`
- `webpack.config.js` - Module Federation host configuration

**What it does**:
- Hosts the single Redux store for the entire application
- Manages routing and protected routes
- Loads remote micro frontends on-demand
- Provides authentication state globally via `window` object
- Persists auth state to localStorage

---

### 2. Dashboard Module
**Location**: `dashboard/`  
**Port**: 3001  
**Responsibility**: Business analytics and statistics

**Exposed Components**:
- `./Dashboard` - Main dashboard with charts and stats

**Features**:
- Sales statistics (total sales, orders, products, users)
- Line chart showing monthly sales trend (Recharts)
- Recent orders table with status
- Reads from `state.dashboard` in container's Redux store

**Standalone Mode**: Can run independently at `http://localhost:3001` with its own Redux store

---

### 3. Product Module
**Location**: `product/`  
**Port**: 3002  
**Responsibility**: Product catalog and shopping cart

**Exposed Components**:
- `./ProductList` - Product grid with add-to-cart functionality
- `./ProductDetail` - Individual product view

**Features**:
- 6 product items with images, prices, descriptions
- Shopping cart with quantity management
- Product detail view with routing (`/products/:id`)
- Dispatches actions: `selectProduct`, `addToCart`, `removeFromCart`, `updateQuantity`
- Reads from `state.products` in container's Redux store

**Standalone Mode**: Can run independently with React Router

---

### 4. Layout Module
**Location**: `layout/`  
**Port**: 3003  
**Responsibility**: Shared header and footer components

**Exposed Components**:
- `./Header` - Navigation bar with auth status
- `./Footer` - Footer with links and social media

**Special Features**:
- **SafeLink Component**: Handles `<Link>` outside Router context
- Subscribes to `window.containerStore` for auth state updates
- Uses `useEffect` to sync with container's store in real-time
- Logout functionality dispatches to container store

**Standalone Mode**: Can run independently with mock auth state

---

### 5. Login Module
**Location**: `login/`  
**Port**: 3004  
**Responsibility**: User authentication

**Exposed Components**:
- `./Login` - Login form with validation

**Features**:
- Email and password validation
- **Credential Validation**: Only `demo@example.com` / `demo123` are accepted
- **Success Flow**: Valid credentials → Redirect to dashboard
- **Failure Flow**: Invalid credentials → Stay on login page with error message
- Error banner displays: "Invalid email or password. Please try again."
- Dispatches directly to `window.containerStore` when available
- Uses `window.authActions.login(user)` to update container state
- 100ms setTimeout before navigation to ensure state update
- Fallback to local store in standalone mode

**Authentication Flow**:
```javascript
// When running in container
if (email === 'demo@example.com' && password === 'demo123') {
  // Valid credentials - login successful
  if (window.containerStore && window.authActions) {
    window.containerStore.dispatch(window.authActions.login(user));
    setTimeout(() => navigate('/dashboard'), 100);
  }
} else {
  // Invalid credentials - show error, stay on login page
  setErrors({ auth: 'Invalid email or password. Please try again.' });
}
```

---

### 6. Payment Module
**Location**: `payment/`  
**Port**: 3005  
**Responsibility**: Payment methods and transaction history

**Exposed Components**:
- `./Payment` - Payment methods display and transaction list
- `./PaymentForm` - Payment form with validation

**Features**:
- Payment methods (Credit Card, PayPal, Bank Account)
- Transaction history with status
- Card number, expiry, CVV validation and formatting
- Reads from `state.payment` in container's Redux store

**Standalone Mode**: Can run independently with its own Redux store

---

## Authentication Flow

### 1. Initial Load
```
User visits http://localhost:3010
         ↓
Container loads and initializes Redux store
         ↓
authSlice reads from localStorage
         ↓
If auth exists → Restore user session
If no auth → isAuthenticated: false
         ↓
ProtectedRoute checks state.auth.isAuthenticated
         ↓
If false → Navigate to /login
If true → Render protected content
```

### 2. Login Process
```
User enters credentials on Login page
         ↓
Login component validates form (email format, password length)
         ↓
   ┌──── Credential Check ────┐
   │                          │
   ▼ VALID                    ▼ INVALID
(demo@example.com / demo123)  (wrong credentials)
   │                          │
   │                          └──> Show error message
   │                               "Invalid email or password"
   │                               Stay on login page ❌
   │
   ▼
User data created: { id: 1, name, email }
         ↓
window.containerStore.dispatch(window.authActions.login(user))
         ↓
authSlice reducer updates state:
  - state.isAuthenticated = true
  - state.user = userObject
         ↓
authSlice saves to localStorage:
  - localStorage.setItem('authState', JSON.stringify(...))
         ↓
Container store broadcasts update to subscribers
         ↓
setTimeout 100ms (ensure React processes state update)
         ↓
navigate('/dashboard', { replace: true })
         ↓
ProtectedRoute re-renders
         ↓
ProtectedRoute's useEffect calls updateAuth()
         ↓
Reads current state: isAuthenticated = true
         ↓
Renders Dashboard component ✅
```

### 3. State Persistence
```
Page Refresh
         ↓
Container reloads
         ↓
Redux store re-initializes
         ↓
authSlice.initialState = loadAuthState()
         ↓
Reads from localStorage.getItem('authState')
         ↓
If exists → Parse JSON and restore state
         ↓
User remains logged in! ✅
```

### 4. Protected Route Mechanism
```jsx
const ProtectedRoute = ({ children }) => {
  // 1. Initialize from container store immediately
  const getInitialAuth = () => {
    if (window.containerStore) {
      return window.containerStore.getState().auth;
    }
    return { isAuthenticated: false, user: null };
  };
  
  const [authState, setAuthState] = useState(getInitialAuth);
  
  // 2. Subscribe to store changes
  useEffect(() => {
    const updateAuth = () => {
      const state = window.containerStore.getState();
      setAuthState(state.auth);
    };
    
    // Call immediately to sync
    updateAuth();
    
    // Subscribe to future changes
    const unsubscribe = window.containerStore.subscribe(updateAuth);
    return unsubscribe;
  }, []);
  
  // 3. Check authentication and render/redirect
  if (!authState?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};
```

---

## Redux State Management

### Centralized Store Architecture

The **container** hosts a single Redux store that ALL micro frontends access. This solves the state sharing problem in micro frontends.

**Store Structure** (`container/src/store.js`):
```javascript
{
  auth: {
    isAuthenticated: boolean,
    user: { id, name, email } | null
  },
  
  products: {
    items: [...6 product objects],
    selectedProduct: {...} | null,
    cart: [{...product, quantity}]
  },
  
  dashboard: {
    stats: { totalSales, totalOrders, totalProducts, activeUsers },
    recentOrders: [...5 orders],
    salesData: [...6 months data]
  },
  
  payment: {
    paymentMethods: [...3 methods],
    transactions: [...3 transactions],
    processing: boolean
  }
}
```

### Global Access Pattern

**Container exposes**:
```javascript
// container/src/index.js
window.authActions = { login, logout };
window.containerStore = store;
```

**Micro frontends access**:
```javascript
// Any micro frontend component
import { useSelector } from 'react-redux';

// Read state
const products = useSelector((state) => state.products?.items || []);

// Dispatch actions
if (window.containerStore && window.authActions) {
  window.containerStore.dispatch(window.authActions.login(user));
}
```

### Why This Works

1. **Singleton Store**: Only one store exists for the entire application
2. **Module Federation Shares Redux**: All modules use the same React-Redux instance (configured as singleton in webpack)
3. **Global Window Object**: Provides fallback access when React context doesn't propagate
4. **localStorage Persistence**: Survives page reloads and HMR during development

---

## Module Federation Setup

### Webpack Configuration Pattern

**Host (Container)**:
```javascript
new ModuleFederationPlugin({
  name: 'container',
  remotes: {
    dashboard: 'dashboard@http://localhost:3001/remoteEntry.js',
    product: 'product@http://localhost:3002/remoteEntry.js',
    layout: 'layout@http://localhost:3003/remoteEntry.js',
    login: 'login@http://localhost:3004/remoteEntry.js',
    payment: 'payment@http://localhost:3005/remoteEntry.js',
  },
  shared: {
    react: { singleton: true, eager: true },
    'react-dom': { singleton: true, eager: true },
    'react-redux': { singleton: true, eager: true },
    '@reduxjs/toolkit': { singleton: true, eager: true },
  },
})
```

**Remote (e.g., Product)**:
```javascript
new ModuleFederationPlugin({
  name: 'product',
  filename: 'remoteEntry.js',
  exposes: {
    './ProductList': './src/ProductList',
    './ProductDetail': './src/ProductDetail',
  },
  shared: {
    react: { singleton: true, eager: true },
    'react-dom': { singleton: true, eager: true },
    'react-router-dom': { singleton: true, eager: true },
    'react-redux': { singleton: true, eager: true },
    '@reduxjs/toolkit': { singleton: true, eager: true },
  },
})
```

### Import Pattern in Container

```javascript
// Lazy load remote components
const Dashboard = lazy(() => import('dashboard/Dashboard'));
const ProductList = lazy(() => import('product/ProductList'));
const Login = lazy(() => import('login/Login'));

// Use with Suspense
<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
  </Routes>
</Suspense>
```

---

## Data Flow

### 1. Component Rendering Flow
```
Browser → http://localhost:3010
         ↓
Container index.js loads
         ↓
Redux store created with all reducers
         ↓
window.containerStore & window.authActions exposed
         ↓
localStorage.getItem('authState') → restore auth if exists
         ↓
App.jsx renders with BrowserRouter
         ↓
Header component (from layout:3003) loads via Module Federation
         ↓
Header subscribes to containerStore for auth updates
         ↓
Router matches current path
         ↓
If protected route → ProtectedRoute component checks auth
         ↓
If authenticated → Load remote component via Module Federation
         ↓
Remote component uses useSelector to read from container store
         ↓
Component renders with data
```

### 2. User Interaction Flow (Add to Cart Example)
```
User clicks "Add to Cart" on ProductList
         ↓
ProductList.jsx: dispatch(addToCart(product))
         ↓
Redux dispatch goes to container's store
         ↓
productSlice.reducer processes action
         ↓
state.products.cart updated
         ↓
Store notifies all subscribers
         ↓
Header component (showing cart count) re-renders
         ↓
ProductList re-renders with updated cart
         ↓
User sees cart count increase in header
```

### 3. Navigation Flow
```
User clicks "Products" link in Header
         ↓
SafeLink component (handles router context)
         ↓
React Router navigate('/products')
         ↓
ProtectedRoute checks authentication
         ↓
If authenticated: Lazy load 'product/ProductList'
         ↓
Module Federation fetches from http://localhost:3002
         ↓
ProductList.jsx loads and renders
         ↓
useSelector reads state.products from container store
         ↓
Products display on screen
```

---

## Key Technical Decisions

### 1. Centralized Redux Store in Container
**Why**: Simplifies state sharing across micro frontends  
**Alternative**: Each micro frontend with its own store (requires complex sync)  
**Trade-off**: Container must know about all reducers upfront

### 2. localStorage for Auth Persistence
**Why**: Survives page reloads, HMR, and provides better UX  
**Alternative**: Session-only auth (user logs out on refresh)  
**Trade-off**: Need to handle token expiration manually

### 3. Window Object for Global Access
**Why**: React Context doesn't always propagate across Module Federation boundaries  
**Alternative**: Only use Redux Context (doesn't work in all scenarios)  
**Trade-off**: Slightly less "React-idiomatic", but more reliable

### 4. setTimeout Before Navigation
**Why**: Ensures Redux state update is processed before route change  
**Alternative**: Use middleware or Promise-based navigation  
**Trade-off**: Small 100ms delay, but ensures reliability

### 5. Standalone Mode Support
**Why**: Each micro frontend can be developed and tested independently  
**Alternative**: Always require container (harder development)  
**Trade-off**: Duplicate code for standalone Redux stores

### 6. SafeLink Component for Navigation
**Why**: `<Link>` from react-router-dom fails outside Router context  
**Alternative**: Always ensure Router context (complex in micro frontends)  
**Trade-off**: Custom component maintenance

---

## Running the Application

### Start All Services
```bash
npm run start:all
```

### Access Points
- **Main Application**: http://localhost:3010
- **Direct Module Access** (for development):
  - Dashboard: http://localhost:3001
  - Products: http://localhost:3002
  - Layout: http://localhost:3003
  - Login: http://localhost:3004
  - Payment: http://localhost:3005

### Demo Credentials
- **Email**: demo@example.com
- **Password**: demo123

---

## Development Workflow

1. **Make changes** to any micro frontend module
2. **Webpack hot reloads** the changed module
3. **Container detects** the change via Module Federation
4. **Components re-render** with updated code
5. **State persists** across hot reloads (thanks to localStorage)

---

## Troubleshooting

### Issue: Products not showing
**Solution**: Ensure container's store includes productSlice with initial data

### Issue: Authentication not persisting
**Solution**: Check localStorage is working, verify authSlice saves to localStorage

### Issue: Navigation redirects to login
**Solution**: Verify ProtectedRoute is reading from containerStore correctly

### Issue: Port already in use
**Solution**: Kill processes on ports 3001-3005, 3010:
```powershell
$ports = @(3001, 3002, 3003, 3004, 3005, 3010); 
foreach($port in $ports) { 
  $proc = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | 
          Select-Object -ExpandProperty OwningProcess; 
  if($proc) { taskkill /F /PID $proc } 
}
```

---

## Summary

This micro frontend architecture demonstrates:
- ✅ **Independent deployment** of frontend modules
- ✅ **Shared state management** via centralized Redux
- ✅ **Runtime integration** using Webpack Module Federation
- ✅ **Authentication persistence** with localStorage
- ✅ **Standalone development** capability for each module
- ✅ **Production-ready patterns** for scalable applications

The architecture balances **independence** (each module can be developed separately) with **integration** (seamless user experience as a single application).
