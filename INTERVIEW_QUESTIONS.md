# Micro Frontend Interview Questions - Project-Based

## 📚 Table of Contents
- [Architecture & Concepts](#architecture--concepts)
- [Module Federation Questions](#module-federation-questions)
- [State Management Questions](#state-management-questions)
- [Authentication & Security](#authentication--security)
- [Project-Specific Questions](#project-specific-questions)
- [Troubleshooting & Debugging](#troubleshooting--debugging)
- [Advanced Topics](#advanced-topics)
- [Behavioral Questions](#behavioral-questions)

---

## Architecture & Concepts

### Q1: What is a Micro Frontend Architecture?
**Answer:**
Micro Frontend Architecture is an architectural style where a frontend application is decomposed into smaller, independently deployable units called micro frontends. Each micro frontend:
- Represents a business domain or feature
- Can be developed and deployed independently
- Has its own technology stack (if needed)
- Integrates with other micro frontends at runtime or build time

**In this project:**
We have 6 micro frontends (Container, Dashboard, Product, Layout, Login, Payment) running on separate ports (3001-3005, 3010), each independently deployable but integrated through Webpack Module Federation.

---

### Q2: What are the benefits and drawbacks of Micro Frontend Architecture?
**Answer:**

**Benefits:**
- **Independent Development**: Teams can work on different modules simultaneously
- **Technology Agnostic**: Each module can use different frameworks (though we use React for consistency)
- **Scalability**: Easy to scale development teams
- **Deployment Flexibility**: Deploy modules independently without affecting others
- **Fault Isolation**: Issues in one module don't crash the entire app

**Drawbacks:**
- **Complexity**: More complex infrastructure and build setup
- **Performance**: Additional network requests for loading modules
- **Shared Dependencies**: Need to manage shared libraries (React, Redux) carefully
- **State Management**: Sharing state across modules requires careful design
- **Testing**: Integration testing becomes more complex

**In this project:**
We manage complexity using Webpack Module Federation for runtime integration and a centralized Redux store in the container for state sharing.

---

### Q3: Explain the architecture of this Micro Frontend application.
**Answer:**

**High-Level Architecture:**
```
Container (Host) at port 3010
├── Redux Store (Centralized)
│   ├── auth slice (localStorage persisted)
│   ├── products slice
│   ├── dashboard slice
│   └── payment slice
├── React Router (Routes)
└── Module Federation Remotes
    ├── Dashboard (:3001)
    ├── Product (:3002)
    ├── Layout (:3003)
    ├── Login (:3004)
    └── Payment (:3005)
```

**Flow:**
1. User accesses http://localhost:3010 (Container)
2. Container initializes Redux store with all reducers
3. Container loads Header/Footer from Layout module
4. User navigates to /login
5. Container lazy loads Login component via Module Federation
6. User logs in → Container store updates → localStorage persists auth
7. Redirect to /dashboard → Container lazy loads Dashboard component
8. All components access the same centralized Redux store

**Key Design Decisions:**
- **Centralized Store**: Single Redux store in container, not distributed
- **Global Access**: `window.containerStore` and `window.authActions` for cross-module access
- **localStorage**: Auth persistence survives page reloads
- **Lazy Loading**: Components loaded on-demand via Module Federation

---

## Module Federation Questions

### Q4: What is Webpack Module Federation? How does it work?
**Answer:**

**Module Federation** is a Webpack 5 feature that allows JavaScript applications to dynamically load code from other applications at runtime.

**Key Concepts:**
- **Host**: Application that loads remote modules (our Container)
- **Remote**: Application that exposes modules to be consumed (Dashboard, Product, etc.)
- **Shared Dependencies**: Libraries shared between host and remotes (React, Redux)
- **remoteEntry.js**: Manifest file that describes what a remote exposes

**How it works:**
1. Each micro frontend builds a `remoteEntry.js` file
2. Container configures remotes in webpack config
3. At runtime, Container fetches remoteEntry.js from remote servers
4. Webpack loads the requested component dynamically
5. Shared dependencies are deduplicated (singleton: true)

**In this project:**
```javascript
// Container webpack config
remotes: {
  dashboard: 'dashboard@http://localhost:3001/remoteEntry.js',
  product: 'product@http://localhost:3002/remoteEntry.js',
  // ... other remotes
}

// Product webpack config (remote)
exposes: {
  './ProductList': './src/ProductList',
  './ProductDetail': './src/ProductDetail',
}
```

---

### Q5: How do you configure Module Federation in this project?
**Answer:**

**Host Configuration (Container):**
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

**Remote Configuration (e.g., Product):**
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
  },
})
```

**Usage in Container:**
```javascript
const ProductList = lazy(() => import('product/ProductList'));
const Dashboard = lazy(() => import('dashboard/Dashboard'));

<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/products" element={<ProductList />} />
  </Routes>
</Suspense>
```

**Key Points:**
- `singleton: true` ensures only one instance of React/Redux
- `eager: true` loads shared dependencies immediately
- `lazy()` enables code splitting and on-demand loading

---

### Q6: What is the difference between singleton and non-singleton dependencies?
**Answer:**

**Singleton (`singleton: true`):**
- Only ONE instance of the dependency exists across all micro frontends
- Required for libraries that maintain global state (React, Redux)
- Prevents version conflicts and state issues

**Non-Singleton (`singleton: false`):**
- Each micro frontend can have its own version
- Used for utility libraries without global state
- Can lead to duplicate code and larger bundle sizes

**In this project:**
```javascript
shared: {
  react: { singleton: true },        // MUST be singleton
  'react-redux': { singleton: true }, // MUST be singleton
  lodash: { singleton: false },       // Can be non-singleton
}
```

**Why React must be singleton:**
- React maintains internal state and reconciliation
- Multiple React instances cause "Invalid Hook Call" errors
- Context doesn't work across different React instances

**Why Redux must be singleton:**
- State would be duplicated across instances
- Components wouldn't share the same store
- Actions dispatched in one instance wouldn't affect others

---

## State Management Questions

### Q7: How is state managed across multiple micro frontends in this project?
**Answer:**

**Approach: Centralized Redux Store in Container**

**Architecture:**
1. **Single Store**: Container hosts ONE Redux store for entire app
2. **All Reducers in Container**: auth, products, dashboard, payment slices defined in `container/src/store.js`
3. **Global Access**: `window.containerStore` exposed for remotes to access
4. **Singleton Redux**: Module Federation shares React-Redux as singleton

**Why Centralized?**
- ✅ Simpler state sharing (no message passing needed)
- ✅ Single source of truth
- ✅ Easy debugging with Redux DevTools
- ✅ Consistent state across all modules

**How Remotes Access Store:**
```javascript
// In any micro frontend component
import { useSelector, useDispatch } from 'react-redux';

const ProductList = () => {
  // Access state from container's store
  const products = useSelector((state) => state.products?.items || []);
  const dispatch = useDispatch();
  
  const handleAddToCart = (product) => {
    dispatch(addToCart(product)); // Dispatches to container store
  };
};
```

**Alternative Approaches (Not Used):**
- **Distributed Stores**: Each module has own store (requires event bus for sync)
- **Props Drilling**: Pass data through props (doesn't scale)
- **Global Events**: Custom event system (more complex)

---

### Q8: Why did you expose Redux store on the window object?
**Answer:**

**Problem:** 
React Context (used by Redux's Provider) doesn't always propagate correctly across Module Federation boundaries. Components loaded from remote modules might not have access to the Provider context.

**Solution:**
```javascript
// container/src/index.js
window.authActions = { login, logout };
window.containerStore = store;
```

**Benefits:**
1. **Guaranteed Access**: Remotes can always access the store via `window`
2. **Fallback Mechanism**: Works when React Context fails
3. **Direct Dispatch**: Can dispatch actions without hooks
4. **Debugging**: Easy to inspect store in browser console

**Usage Example (Login Module):**
```javascript
// Check if running in container
if (window.containerStore && window.authActions) {
  // Direct dispatch to container store
  window.containerStore.dispatch(window.authActions.login(user));
} else {
  // Standalone mode - use local store
  dispatch({ type: 'auth/login', payload: user });
}
```

**Trade-offs:**
- ❌ Less "React-idiomatic" (using window object)
- ✅ More reliable across Module Federation
- ✅ Enables standalone mode with fallback

---

### Q9: Explain the Redux store structure in this project.
**Answer:**

**Store Structure:**
```javascript
{
  auth: {
    isAuthenticated: false,
    user: null
  },
  
  products: {
    items: [
      { id: 1, name: "Laptop", price: 999, image: "...", ... },
      // ... 6 products total
    ],
    selectedProduct: null,
    cart: [
      { id: 1, name: "Laptop", quantity: 2, ... }
    ]
  },
  
  dashboard: {
    stats: {
      totalSales: "$125,489",
      totalOrders: "1,234",
      totalProducts: "456",
      activeUsers: "8,901"
    },
    recentOrders: [...],
    salesData: [...] // Monthly sales for charts
  },
  
  payment: {
    paymentMethods: [
      { id: 1, type: "Credit Card", last4: "4242", ... }
    ],
    transactions: [...],
    processing: false
  }
}
```

**Store Location:**
All reducers defined in `container/src/store.js` (NOT imported from remotes)

**Why All in Container?**
- Avoids Module Federation async loading issues
- Ensures store is available immediately
- Simpler to manage initial state

**Actions Available:**
- **Auth**: `login(user)`, `logout()`
- **Products**: `selectProduct(id)`, `addToCart(product)`, `removeFromCart(id)`, `updateQuantity({id, quantity})`
- **Dashboard**: (read-only, no actions needed)
- **Payment**: (read-only in current implementation)

---

## Authentication & Security

### Q10: How is authentication implemented in this micro frontend?
**Answer:**

**Authentication Flow:**

**1. Login Process:**
```
User enters credentials → Validate form → Check credentials
  ├── ✅ Valid (demo@example.com / demo123)
  │   ├── Create user object
  │   ├── Dispatch login action to Redux
  │   ├── Save to localStorage
  │   └── Navigate to /dashboard
  └── ❌ Invalid
      ├── Display error: "Invalid email or password"
      └── Stay on login page
```

**2. State Persistence:**
```javascript
// authSlice.js
const loadAuthState = () => {
  try {
    const authState = localStorage.getItem('authState');
    if (authState) {
      return JSON.parse(authState);
    }
  } catch (err) {
    console.error('Error loading auth state:', err);
  }
  return { isAuthenticated: false, user: null };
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
      localStorage.setItem('authState', JSON.stringify({
        isAuthenticated: true,
        user: action.payload
      }));
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.user = null;
      localStorage.removeItem('authState');
    }
  }
});
```

**3. Protected Routes:**
```javascript
const ProtectedRoute = ({ children }) => {
  const [authState, setAuthState] = useState(() => {
    if (window.containerStore) {
      return window.containerStore.getState().auth;
    }
    return { isAuthenticated: false, user: null };
  });
  
  useEffect(() => {
    const updateAuth = () => {
      const state = window.containerStore.getState();
      setAuthState(state.auth);
    };
    
    updateAuth();
    const unsubscribe = window.containerStore.subscribe(updateAuth);
    return unsubscribe;
  }, []);
  
  if (!authState?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};
```

**Security Features:**
- ✅ Credential validation (only demo@example.com/demo123 accepted)
- ✅ Protected routes (redirect to login if not authenticated)
- ✅ Session persistence (survives page refresh)
- ✅ Logout clears localStorage

**Limitations (Production TODO):**
- ❌ No JWT tokens
- ❌ No token expiration
- ❌ No refresh token mechanism
- ❌ No backend API integration

---

### Q11: Why use localStorage for authentication? What are the security concerns?
**Answer:**

**Why localStorage:**
1. **Persistence**: Survives page refresh and browser restart
2. **Simplicity**: Easy to implement and debug
3. **Synchronous API**: No async complexity
4. **Better UX**: User stays logged in

**Security Concerns:**
1. **XSS Vulnerability**: JavaScript can access localStorage
   - Malicious scripts can steal auth data
   - Solution: Sanitize all user inputs, use CSP headers

2. **No HTTP-Only Protection**: Unlike cookies, can't be HTTP-only
   - Solution: In production, use secure cookies or IndexedDB

3. **Cross-Tab Issues**: Changes in one tab don't sync to others
   - Solution: Use `storage` event listener for sync

**Production Recommendations:**
```javascript
// Better approach for production
const authSlice = createSlice({
  reducers: {
    login: (state, action) => {
      // Store only token, not full user object
      const token = action.payload.token;
      localStorage.setItem('authToken', token);
      
      // Set expiration
      const expiry = Date.now() + (24 * 60 * 60 * 1000); // 24 hours
      localStorage.setItem('authExpiry', expiry);
    },
    checkTokenExpiry: (state) => {
      const expiry = localStorage.getItem('authExpiry');
      if (Date.now() > expiry) {
        // Auto logout on expiry
        state.isAuthenticated = false;
        localStorage.clear();
      }
    }
  }
});
```

**Best Practices:**
- ✅ Encrypt sensitive data before storing
- ✅ Implement token expiration
- ✅ Use secure, HTTP-only cookies for tokens when possible
- ✅ Implement refresh token mechanism
- ✅ Clear storage on logout
- ✅ Use Content Security Policy (CSP)

---

## Project-Specific Questions

### Q12: Walk me through what happens when a user clicks "Add to Cart" on a product.
**Answer:**

**Step-by-Step Flow:**

**1. User Interaction:**
```
User viewing ProductList component (from product:3002)
  ↓
Clicks "Add to Cart" button on Laptop product
```

**2. Component Handler:**
```javascript
// ProductList.jsx
const handleAddToCart = (product) => {
  dispatch(addToCart(product));
};
```

**3. Redux Dispatch:**
```javascript
// Action dispatched to container's Redux store
{
  type: 'products/addToCart',
  payload: {
    id: 1,
    name: "Laptop",
    price: 999,
    image: "...",
    description: "..."
  }
}
```

**4. Reducer Processing:**
```javascript
// container/src/store.js - productSlice reducer
addToCart: (state, action) => {
  const existingItem = state.cart.find(item => item.id === action.payload.id);
  
  if (existingItem) {
    existingItem.quantity += 1; // Increment quantity
  } else {
    state.cart.push({
      ...action.payload,
      quantity: 1 // Add new item with quantity 1
    });
  }
}
```

**5. State Update:**
```javascript
// State before:
{ products: { cart: [] } }

// State after:
{ products: { 
  cart: [
    { id: 1, name: "Laptop", price: 999, quantity: 1, ... }
  ] 
}}
```

**6. UI Updates (Multiple Components):**
- **ProductList**: Button changes to "In Cart" or shows updated quantity
- **Header** (from layout:3003): Cart badge shows "1 item"
- **Product Detail**: If open, shows item in cart

**7. Subscription Notification:**
```javascript
// Header component is subscribed to store
useEffect(() => {
  const updateCart = () => {
    const cart = window.containerStore.getState().products.cart;
    setCartCount(cart.length);
  };
  
  const unsubscribe = window.containerStore.subscribe(updateCart);
  return unsubscribe;
}, []);
```

**Result:**
User sees cart count increase in header, button state changes, cart UI updates - all synchronized through the centralized Redux store!

---

### Q13: How does navigation work between micro frontends?
**Answer:**

**Navigation Architecture:**

**1. Router Setup:**
```javascript
// Container - Single BrowserRouter for entire app
<BrowserRouter>
  <Header /> {/* Always visible */}
  <Routes>
    <Route path="/login" element={<Login />} />
    <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
    <Route path="/products" element={<ProtectedRoute><ProductList /></ProtectedRoute>} />
    <Route path="/products/:id" element={<ProtectedRoute><ProductDetail /></ProtectedRoute>} />
    <Route path="/payment" element={<ProtectedRoute><Payment /></ProtectedRoute>} />
  </Routes>
  <Footer /> {/* Always visible */}
</BrowserRouter>
```

**2. Navigation Methods:**

**Method 1: Links in Header (SafeLink component)**
```javascript
// Header.jsx (from layout:3003)
const SafeLink = ({ to, children }) => {
  const navigate = window.navigate || (() => {});
  
  return (
    <a href={to} onClick={(e) => {
      e.preventDefault();
      navigate(to);
    }}>
      {children}
    </a>
  );
};
```

**Method 2: Programmatic Navigation**
```javascript
// Login.jsx
import { useNavigate } from 'react-router-dom';

const Login = () => {
  const navigate = useNavigate();
  
  const handleLogin = () => {
    // ... auth logic
    navigate('/dashboard', { replace: true });
  };
};
```

**3. Navigation Flow Example:**
```
User clicks "Products" link in Header
  ↓
SafeLink onClick handler prevents default
  ↓
Calls navigate('/products')
  ↓
React Router matches route in Container
  ↓
Container lazy loads product/ProductList via Module Federation
  ↓
Webpack fetches http://localhost:3002/remoteEntry.js
  ↓
ProductList component loads and renders
  ↓
useSelector reads products from container's store
  ↓
Products display on screen
```

**4. Route Protection:**
```javascript
// ProtectedRoute checks auth before rendering
const ProtectedRoute = ({ children }) => {
  const authState = window.containerStore.getState().auth;
  
  if (!authState?.isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};
```

**Key Points:**
- ✅ Single Router in Container (not per micro frontend)
- ✅ Lazy loading with `React.lazy()` for code splitting
- ✅ SafeLink handles navigation outside Router context
- ✅ Protected routes check authentication before rendering

---

### Q14: What happens if one micro frontend crashes? How do you handle errors?
**Answer:**

**Error Handling Strategy:**

**1. Error Boundaries (React):**
```javascript
// Container - Wrap each route with ErrorBoundary
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }
  
  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }
  
  componentDidCatch(error, errorInfo) {
    console.error('Micro Frontend Error:', error, errorInfo);
    // Log to monitoring service (e.g., Sentry)
  }
  
  render() {
    if (this.state.hasError) {
      return (
        <div className="error-container">
          <h1>Something went wrong</h1>
          <p>This module failed to load. Other modules are still available.</p>
          <button onClick={() => window.location.href = '/'}>
            Go to Home
          </button>
        </div>
      );
    }
    
    return this.props.children;
  }
}

// Usage
<Suspense fallback={<Loading />}>
  <Routes>
    <Route path="/dashboard" element={
      <ErrorBoundary>
        <Dashboard />
      </ErrorBoundary>
    } />
  </Routes>
</Suspense>
```

**2. Module Loading Errors:**
```javascript
// Container - Handle Module Federation loading failures
const loadComponent = (scope, module) => {
  return async () => {
    try {
      const container = await window[scope];
      const factory = await container.get(module);
      return factory();
    } catch (error) {
      console.error(`Failed to load ${scope}/${module}:`, error);
      // Return fallback component
      return () => (
        <div>Module failed to load. Please refresh.</div>
      );
    }
  };
};

const Dashboard = lazy(loadComponent('dashboard', './Dashboard'));
```

**3. Graceful Degradation:**
```javascript
// ProductList - Fallback if store unavailable
const ProductList = () => {
  const products = useSelector((state) => state.products?.items || []);
  
  if (!products || products.length === 0) {
    return <EmptyState message="Products unavailable" />;
  }
  
  return <ProductGrid products={products} />;
};
```

**4. Health Checks:**
```javascript
// Container - Check if remotes are available
useEffect(() => {
  const checkRemoteHealth = async () => {
    try {
      const response = await fetch('http://localhost:3002/remoteEntry.js');
      if (!response.ok) {
        console.warn('Product module unavailable');
        // Show notification to user
      }
    } catch (error) {
      console.error('Remote health check failed:', error);
    }
  };
  
  checkRemoteHealth();
}, []);
```

**Isolation Benefits:**
- ✅ Dashboard crash doesn't affect Product module
- ✅ Failed module shows error UI, rest of app works
- ✅ Container remains stable
- ✅ User can navigate to other working modules

**Production Best Practices:**
- ✅ Implement error boundaries for each micro frontend
- ✅ Log errors to monitoring service (Sentry, LogRocket)
- ✅ Show user-friendly error messages
- ✅ Provide retry mechanisms
- ✅ Monitor remote health
- ✅ Implement fallback UIs

---

### Q15: How would you deploy this micro frontend application to production?
**Answer:**

**Deployment Architecture:**

**1. Build Process:**
```bash
# Build each micro frontend separately
cd dashboard && npm run build
cd product && npm run build
cd layout && npm run build
cd login && npm run build
cd payment && npm run build
cd container && npm run build
```

**2. Deployment Options:**

**Option A: Separate Deployments (Recommended)**
```
Each micro frontend → Separate S3 bucket or CDN
├── dashboard.myapp.com → Dashboard build
├── products.myapp.com → Product build
├── layout.myapp.com → Layout build
├── login.myapp.com → Login build
├── payment.myapp.com → Payment build
└── myapp.com → Container build

Container webpack.config.js:
remotes: {
  dashboard: 'dashboard@https://dashboard.myapp.com/remoteEntry.js',
  product: 'product@https://products.myapp.com/remoteEntry.js',
  // ... etc
}
```

**Option B: Monorepo with Shared Hosting**
```
All micro frontends → Single S3/CDN with subfolders
myapp.com/
├── /dashboard/remoteEntry.js
├── /product/remoteEntry.js
├── /layout/remoteEntry.js
├── /login/remoteEntry.js
├── /payment/remoteEntry.js
└── /container/ (root)
```

**3. CI/CD Pipeline (GitHub Actions example):**
```yaml
name: Deploy Micro Frontends

on:
  push:
    branches: [main]

jobs:
  deploy-dashboard:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      - name: Install dependencies
        run: cd dashboard && npm ci
      - name: Build
        run: cd dashboard && npm run build
      - name: Deploy to S3
        run: aws s3 sync dashboard/dist s3://dashboard.myapp.com
      - name: Invalidate CloudFront
        run: aws cloudfront create-invalidation --distribution-id ${{ secrets.CF_DIST_ID }}
  
  deploy-product:
    # Similar for product module
  
  deploy-container:
    needs: [deploy-dashboard, deploy-product, ...]
    # Deploy container last after all remotes are deployed
```

**4. Environment Configuration:**
```javascript
// webpack.config.js - Use environment variables
const remoteUrl = process.env.NODE_ENV === 'production'
  ? 'https://dashboard.myapp.com'
  : 'http://localhost:3001';

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      remotes: {
        dashboard: `dashboard@${remoteUrl}/remoteEntry.js`
      }
    })
  ]
};
```

**5. Versioning Strategy:**
```
dashboard.myapp.com/
├── v1.2.3/remoteEntry.js (specific version)
├── latest/remoteEntry.js (symlink to latest)

Container can specify:
- dashboard@https://dashboard.myapp.com/v1.2.3/remoteEntry.js (pinned)
- dashboard@https://dashboard.myapp.com/latest/remoteEntry.js (always latest)
```

**6. Production Checklist:**
- ✅ Configure CORS for cross-origin module loading
- ✅ Enable caching for remoteEntry.js (short TTL)
- ✅ Set up CDN (CloudFront, Cloudflare) for fast loading
- ✅ Implement health checks for each module
- ✅ Add monitoring (Sentry, Datadog, New Relic)
- ✅ Enable HTTPS for all modules
- ✅ Implement CSP headers
- ✅ Add error tracking
- ✅ Set up rollback mechanism
- ✅ Test cross-module integration in staging

---

## Troubleshooting & Debugging

### Q16: How do you debug issues in a micro frontend architecture?
**Answer:**

**Debugging Tools & Techniques:**

**1. Redux DevTools:**
```javascript
// Container store.js
const store = configureStore({
  reducer: {...},
  devTools: process.env.NODE_ENV !== 'production', // Enable in dev
});

// In browser:
// 1. Open Redux DevTools extension
// 2. View all state changes across all micro frontends
// 3. Time-travel debugging
// 4. Inspect action payloads
```

**2. Module Federation Debugging:**
```javascript
// Check if remote is loaded
console.log('Available remotes:', Object.keys(window));
console.log('Dashboard remote:', window.dashboard);

// Check shared dependencies
console.log('React version:', React.version);
console.log('Redux store:', window.containerStore?.getState());

// Enable verbose Module Federation logging
// webpack.config.js
module.exports = {
  optimization: {
    moduleIds: 'named', // Shows readable module names
  },
  stats: 'verbose', // Detailed build output
};
```

**3. Network Tab Analysis:**
```
What to check:
1. remoteEntry.js files loading (200 status)
2. Chunk files loading correctly
3. CORS headers present
4. Response times
5. Caching headers

Example investigation:
http://localhost:3002/remoteEntry.js → 404 = Product module not running
http://localhost:3002/remoteEntry.js → CORS error = Wrong CORS config
```

**4. Console Logging:**
```javascript
// Structured logging for debugging
console.group('🔐 Login Process');
console.log('User:', user);
console.log('Store before:', window.containerStore.getState().auth);
window.containerStore.dispatch(window.authActions.login(user));
console.log('Store after:', window.containerStore.getState().auth);
console.groupEnd();
```

**5. React DevTools:**
```
- Inspect component tree across micro frontends
- Check props passed to components
- Verify hooks state
- Track re-renders and performance
```

**6. Common Issues & Solutions:**

| Issue | Debugging Steps | Solution |
|-------|----------------|----------|
| Component not loading | Check Network tab for remoteEntry.js | Ensure remote module is running |
| "Invalid Hook Call" error | Check if React is singleton | Add `singleton: true` in webpack config |
| State not updating | Check Redux DevTools for actions | Verify action is dispatched to correct store |
| Blank screen | Check browser console for errors | Add Error Boundaries |
| Redirect loop | Check ProtectedRoute logic | Verify localStorage auth state |

**7. Performance Debugging:**
```javascript
// Measure module loading time
console.time('Loading Dashboard');
const Dashboard = lazy(() => import('dashboard/Dashboard'));
console.timeEnd('Loading Dashboard');

// Lighthouse CI for performance metrics
// Monitor bundle sizes
npm run build -- --analyze
```

---

## Advanced Topics

### Q17: How would you implement shared UI components across micro frontends?
**Answer:**

**Approach 1: Dedicated Shared Components Module**
```
shared-ui/ (Port 3000)
├── Button.jsx
├── Input.jsx
├── Modal.jsx
└── Card.jsx

// webpack.config.js
exposes: {
  './Button': './src/Button',
  './Input': './src/Input',
}

// Usage in Product module
import Button from 'sharedUI/Button';
```

**Approach 2: NPM Package**
```bash
# Create shared components package
@myapp/ui-components

# Install in each micro frontend
npm install @myapp/ui-components

// Usage
import { Button, Input } from '@myapp/ui-components';
```

**Approach 3: Host in Container**
```javascript
// Container exposes shared components
// webpack.config.js
exposes: {
  './Button': './src/components/Button',
  './Input': './src/components/Input',
}

// Remotes consume from container
remotes: {
  container: 'container@http://localhost:3010/remoteEntry.js'
}

// Usage in Product
import Button from 'container/Button';
```

**Comparison:**

| Approach | Pros | Cons |
|----------|------|------|
| Dedicated Module | Centralized, easy updates | Extra module to deploy |
| NPM Package | Versioned, build-time | Requires rebuild to update |
| Container Exposes | No extra deploy | Container becomes bloated |

**In this project:**
We could extract common components (Loading, ErrorBoundary) into a shared module. Currently, each module has its own components for independence.

**Best Practice:**
Use NPM packages for stable, versioned components. Use Module Federation for frequently changing shared components.

---

### Q18: How would you implement feature flags in this micro frontend architecture?
**Answer:**

**Implementation Strategy:**

**1. Centralized Feature Flag Service:**
```javascript
// container/src/services/featureFlags.js
class FeatureFlagService {
  constructor() {
    this.flags = this.loadFlags();
  }
  
  loadFlags() {
    // Load from API or config
    return {
      enableNewDashboard: true,
      enablePaymentIntegration: false,
      enableProductReviews: true,
    };
  }
  
  isEnabled(flagName) {
    return this.flags[flagName] || false;
  }
  
  async refresh() {
    // Fetch latest flags from server
    const response = await fetch('/api/feature-flags');
    this.flags = await response.json();
  }
}

const featureFlags = new FeatureFlagService();
window.featureFlags = featureFlags; // Global access

export default featureFlags;
```

**2. Usage in Components:**
```javascript
// Dashboard.jsx
import featureFlags from 'container/featureFlags';

const Dashboard = () => {
  const showNewDashboard = featureFlags.isEnabled('enableNewDashboard');
  
  if (showNewDashboard) {
    return <NewDashboard />;
  }
  
  return <OldDashboard />;
};
```

**3. React Hook for Feature Flags:**
```javascript
// useFeatureFlag.js
const useFeatureFlag = (flagName) => {
  const [isEnabled, setIsEnabled] = useState(
    window.featureFlags?.isEnabled(flagName) || false
  );
  
  useEffect(() => {
    const checkFlag = () => {
      setIsEnabled(window.featureFlags?.isEnabled(flagName) || false);
    };
    
    // Listen for flag updates
    window.addEventListener('featureFlagsUpdated', checkFlag);
    return () => window.removeEventListener('featureFlagsUpdated', checkFlag);
  }, [flagName]);
  
  return isEnabled;
};

// Usage
const ProductList = () => {
  const showReviews = useFeatureFlag('enableProductReviews');
  
  return (
    <div>
      <Products />
      {showReviews && <Reviews />}
    </div>
  );
};
```

**4. Per-Micro Frontend Flags:**
```javascript
// Enable/disable entire modules
const Dashboard = featureFlags.isEnabled('enableDashboard')
  ? lazy(() => import('dashboard/Dashboard'))
  : () => <ComingSoon />;

<Route path="/dashboard" element={<Dashboard />} />
```

**5. A/B Testing:**
```javascript
const getUserVariant = (userId) => {
  return userId % 2 === 0 ? 'A' : 'B';
};

const ProductList = () => {
  const user = useSelector((state) => state.auth.user);
  const variant = getUserVariant(user.id);
  
  return variant === 'A' ? <ProductListV1 /> : <ProductListV2 />;
};
```

**Integration with Tools:**
- LaunchDarkly
- Split.io
- Optimizely
- Custom backend API

---

### Q19: How would you handle API calls and backend integration?
**Answer:**

**Implementation Options:**

**Option 1: Centralized API Service in Container**
```javascript
// container/src/services/api.js
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL,
  timeout: 10000,
});

// Add auth interceptor
apiClient.interceptors.request.use((config) => {
  const authState = localStorage.getItem('authState');
  if (authState) {
    const { token } = JSON.parse(authState);
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API methods
export const productAPI = {
  getAll: () => apiClient.get('/products'),
  getById: (id) => apiClient.get(`/products/${id}`),
  create: (product) => apiClient.post('/products', product),
};

export const authAPI = {
  login: (credentials) => apiClient.post('/auth/login', credentials),
  logout: () => apiClient.post('/auth/logout'),
};

// Expose globally
window.api = { productAPI, authAPI };
```

**Option 2: GraphQL with Apollo Client**
```javascript
// container/src/apolloClient.js
import { ApolloClient, InMemoryCache } from '@apollo/client';

const client = new ApolloClient({
  uri: 'https://api.myapp.com/graphql',
  cache: new InMemoryCache(),
  headers: {
    authorization: `Bearer ${localStorage.getItem('token')}`,
  },
});

window.apolloClient = client;

// Usage in Product module
import { useQuery, gql } from '@apollo/client';

const GET_PRODUCTS = gql`
  query GetProducts {
    products {
      id
      name
      price
    }
  }
`;

const ProductList = () => {
  const { loading, error, data } = useQuery(GET_PRODUCTS);
  
  if (loading) return <Loading />;
  if (error) return <Error />;
  
  return <ProductGrid products={data.products} />;
};
```

**Option 3: Backend for Frontend (BFF) Pattern**
```
Each micro frontend → Dedicated BFF

Frontend                  Backend
┌─────────────┐         ┌──────────────┐
│  Dashboard  │────────→│ Dashboard BFF│───┐
└─────────────┘         └──────────────┘   │
                                           │
┌─────────────┐         ┌──────────────┐   │   ┌─────────────┐
│   Product   │────────→│  Product BFF │───┼──→│   Core API  │
└─────────────┘         └──────────────┘   │   └─────────────┘
                                           │
┌─────────────┐         ┌──────────────┐   │
│   Payment   │────────→│  Payment BFF │───┘
└─────────────┘         └──────────────┘
```

**Benefits:**
- Each micro frontend team controls their BFF
- Can aggregate data from multiple services
- Optimize payloads for each frontend

**Redux Integration:**
```javascript
// Redux Thunk for async actions
import { createAsyncThunk } from '@reduxjs/toolkit';

export const fetchProducts = createAsyncThunk(
  'products/fetchAll',
  async () => {
    const response = await window.api.productAPI.getAll();
    return response.data;
  }
);

const productSlice = createSlice({
  name: 'products',
  initialState: { items: [], loading: false, error: null },
  extraReducers: (builder) => {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message;
      });
  },
});

// Usage
const ProductList = () => {
  const dispatch = useDispatch();
  const { items, loading, error } = useSelector((state) => state.products);
  
  useEffect(() => {
    dispatch(fetchProducts());
  }, [dispatch]);
  
  if (loading) return <Loading />;
  return <ProductGrid products={items} />;
};
```

---

### Q20: How would you implement micro frontend versioning and backward compatibility?
**Answer:**

**Versioning Strategy:**

**1. Semantic Versioning:**
```
dashboard@1.2.3
├── Major (1): Breaking changes
├── Minor (2): New features, backward compatible
└── Patch (3): Bug fixes

Examples:
1.0.0 → 1.1.0: Added new chart type (backward compatible)
1.1.0 → 2.0.0: Changed prop interface (breaking)
2.0.0 → 2.0.1: Fixed chart rendering bug (patch)
```

**2. Version in URL:**
```javascript
// Production webpack config
remotes: {
  dashboard: 'dashboard@https://cdn.myapp.com/dashboard/v1.2.3/remoteEntry.js',
}

// Rolling upgrade strategy
// 1. Deploy dashboard v1.3.0
// 2. Test in staging
// 3. Update container config to v1.3.0
// 4. Deploy container
// 5. Keep v1.2.3 for rollback
```

**3. API Versioning Contract:**
```javascript
// Exposed module interface
// dashboard/v1/index.js
export const Dashboard = () => { /* v1 implementation */ };
export const version = '1.0.0';
export const requiredProps = ['userId', 'dateRange'];

// dashboard/v2/index.js
export const Dashboard = () => { /* v2 implementation */ };
export const version = '2.0.0';
export const requiredProps = ['userId', 'dateRange', 'theme'];

// Container can choose version
const Dashboard = lazy(() => 
  import(/* webpackIgnore: true */ 'dashboard/v1/Dashboard')
);
```

**4. Adapter Pattern for Compatibility:**
```javascript
// Adapter for breaking changes
const DashboardAdapter = ({ oldProp, newProp, ...props }) => {
  // Transform old props to new format
  const adaptedProps = {
    ...props,
    theme: oldProp ? convertOldToNew(oldProp) : newProp,
  };
  
  return <DashboardV2 {...adaptedProps} />;
};

// Container uses adapter
<DashboardAdapter oldProp={oldValue} />
```

**5. Feature Detection:**
```javascript
// Check if remote supports feature
const checkFeatureSupport = async () => {
  const module = await import('dashboard/Dashboard');
  return {
    hasExport: !!module.exportData,
    version: module.version,
    supportedFeatures: module.features || [],
  };
};

// Conditional rendering
if (await checkFeatureSupport().hasExport) {
  <Button onClick={exportData}>Export</Button>
}
```

**6. Gradual Rollout:**
```javascript
// Canary deployment
const getDashboardVersion = (userId) => {
  // 10% of users get v2, 90% stay on v1
  const canaryUsers = ['user1', 'user2', 'user3'];
  return canaryUsers.includes(userId) ? 'v2' : 'v1';
};

const Dashboard = lazy(() => {
  const user = store.getState().auth.user;
  const version = getDashboardVersion(user.id);
  return import(`dashboard/${version}/Dashboard`);
});
```

**7. Deprecation Strategy:**
```javascript
// Mark features as deprecated
const DeprecatedFeature = () => {
  console.warn('This feature is deprecated and will be removed in v3.0.0');
  return <OldFeature />;
};

// Provide migration path
/**
 * @deprecated Use NewDashboard instead. Will be removed in v3.0.0
 * @see https://docs.myapp.com/migration-guide
 */
export const OldDashboard = () => { ... };
```

---

## Behavioral Questions

### Q21: Describe a challenge you faced with this micro frontend architecture and how you solved it.
**Answer:**

**Challenge: Authentication State Not Persisting Across Navigation**

**Problem:**
- User logged in successfully
- Navigated to /dashboard
- Immediately redirected back to /login
- State was lost during navigation

**Investigation:**
1. Checked Redux DevTools → Auth state was being set correctly
2. Added console logs → State existed but ProtectedRoute wasn't reading it
3. Discovered: React Context wasn't propagating across Module Federation

**Attempted Solutions:**
1. ❌ **Direct useSelector in ProtectedRoute**: Didn't work because of timing
2. ❌ **Expose slices from remotes**: Module Federation async loading errors
3. ✅ **localStorage + window.containerStore**: WORKED!

**Final Solution:**
```javascript
// 1. Save auth to localStorage in authSlice
login: (state, action) => {
  state.isAuthenticated = true;
  state.user = action.payload;
  localStorage.setItem('authState', JSON.stringify({
    isAuthenticated: true,
    user: action.payload
  }));
}

// 2. Load on initialization
const loadAuthState = () => {
  const authState = localStorage.getItem('authState');
  return authState ? JSON.parse(authState) : { isAuthenticated: false };
};

// 3. ProtectedRoute subscribes to store
useEffect(() => {
  const updateAuth = () => {
    const state = window.containerStore.getState();
    setAuthState(state.auth);
  };
  const unsubscribe = window.containerStore.subscribe(updateAuth);
  return unsubscribe;
}, []);
```

**Result:**
✅ User stays logged in across navigation
✅ State persists across page reloads
✅ Works reliably across all modules

**Lesson Learned:**
In micro frontend architectures, don't rely solely on React Context. Use a combination of:
- localStorage for persistence
- Global window objects for cross-module access
- Store subscriptions for real-time updates

---

### Q22: How would you explain micro frontends to a non-technical stakeholder?
**Answer:**

**Analogy: Building with LEGO Blocks**

**Traditional Monolithic Frontend:**
Imagine building a car from one giant molded piece of plastic. If you want to change the wheels, you have to rebuild the entire car.

**Micro Frontend:**
Now imagine building the same car with LEGO blocks. Each part (wheels, body, windows) is separate:
- **Different teams** can work on different parts simultaneously
- You can **upgrade the wheels** without touching the body
- If the **door breaks**, you replace just the door, not the whole car
- You can even **mix and match** parts from different LEGO sets

**In Our Application:**
- **Dashboard Team** → Works on analytics (Port 3001)
- **Product Team** → Works on shopping features (Port 3002)
- **Payment Team** → Works on checkout (Port 3005)

Each team:
- ✅ Develops independently
- ✅ Deploys their part separately
- ✅ Doesn't break other teams' work

**Business Benefits:**
1. **Faster Time to Market**: Teams work in parallel
2. **Reduced Risk**: Small deployments = less risk
3. **Team Autonomy**: Teams own their features end-to-end
4. **Scalability**: Easy to add new features/teams
5. **Cost Effective**: Update only what changes, not everything

**Real Example:**
"Remember when we updated the product catalog last month? With micro frontends, we deployed just the Product module. The Dashboard, Login, and Payment continued running without any downtime or risk!"

---

### Q23: What would you improve in this micro frontend architecture if you had more time?
**Answer:**

**Improvements & Next Steps:**

**1. Backend Integration:**
- Replace mock data with real API calls
- Implement JWT token authentication
- Add refresh token mechanism
- Error handling and retry logic

**2. Testing:**
```javascript
// Unit tests for each module
// Integration tests across modules
// E2E tests with Cypress

describe('Product to Cart Flow', () => {
  it('should add product to cart and update header', () => {
    cy.visit('/products');
    cy.get('[data-testid="product-1"]').click();
    cy.get('[data-testid="add-to-cart"]').click();
    cy.get('[data-testid="cart-count"]').should('contain', '1');
  });
});
```

**3. Performance Optimization:**
- Implement code splitting per route
- Add service worker for offline support
- Optimize bundle sizes (tree shaking, minification)
- Implement CDN caching strategy
- Lazy load images

**4. Error Handling & Monitoring:**
- Add Sentry for error tracking
- Implement health checks for each module
- Add performance monitoring (Lighthouse CI)
- User analytics (Google Analytics, Mixpanel)

**5. Developer Experience:**
- Add TypeScript for type safety
- Implement Storybook for component documentation
- Add pre-commit hooks (Husky + lint-staged)
- Automated testing in CI/CD

**6. Security:**
- Implement Content Security Policy (CSP)
- Add rate limiting
- Input sanitization and XSS protection
- Implement token expiration
- HTTPS enforcement

**7. Scalability:**
- Implement API Gateway
- Add load balancing
- Database optimization
- Caching layer (Redis)
- Horizontal scaling

**8. Accessibility:**
- ARIA labels
- Keyboard navigation
- Screen reader support
- Color contrast compliance (WCAG AA)

**9. Internationalization:**
- Multi-language support (i18n)
- Currency formatting
- Date/time localization

**10. Advanced Features:**
- Feature flags (LaunchDarkly)
- A/B testing framework
- Real-time updates (WebSockets)
- Push notifications

---

## Summary

This document covers:
- ✅ 23 comprehensive interview questions
- ✅ Architecture and design patterns
- ✅ Module Federation deep dive
- ✅ State management strategies
- ✅ Authentication implementation
- ✅ Debugging and troubleshooting
- ✅ Deployment strategies
- ✅ Advanced topics (API integration, versioning, feature flags)
- ✅ Real-world challenges and solutions
- ✅ Future improvements

**Key Takeaways:**
1. Micro frontends enable **team autonomy** and **independent deployments**
2. **Webpack Module Federation** provides runtime integration
3. **Centralized state management** simplifies data sharing
4. **localStorage** ensures auth persistence
5. **Error boundaries** provide fault isolation
6. **Proper planning** is crucial for production deployment

Good luck with your interview! 🚀
