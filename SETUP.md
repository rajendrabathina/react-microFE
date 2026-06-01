# Quick Start Guide

## Installation

1. **Install dependencies for all modules:**
   ```bash
   npm install
   cd container && npm install
   cd ../dashboard && npm install
   cd ../product && npm install
   cd ../layout && npm install
   cd ../login && npm install
   cd ../payment && npm install
   ```

   Or use the convenience script:
   ```bash
   npm run install:all
   ```

## Running the Application

### Option 1: Start All Modules (Recommended for development)

Open 6 separate terminal windows and run:

```bash
# Terminal 1 - Container (Shell)
cd container
npm start
# Runs on http://localhost:3000

# Terminal 2 - Dashboard
cd dashboard
npm start
# Runs on http://localhost:3001

# Terminal 3 - Product
cd product
npm start
# Runs on http://localhost:3002

# Terminal 4 - Layout (Header/Footer)
cd layout
npm start
# Runs on http://localhost:3003

# Terminal 5 - Login
cd login
npm start
# Runs on http://localhost:3004

# Terminal 6 - Payment
cd payment
npm start
# Runs on http://localhost:3005
```

### Option 2: Using Concurrently (if installed)
```bash
npm run start:all
```

## Accessing the Application

1. **Main Application**: http://localhost:3000
2. **Login first** with demo credentials:
   - Email: `demo@example.com`
   - Password: `demo123`
3. After login, you'll be redirected to the Dashboard
4. Navigate through the app using the header menu

## Individual Module Access

Each micro frontend can also be accessed standalone:
- Dashboard: http://localhost:3001
- Product: http://localhost:3002
- Layout: http://localhost:3003
- Login: http://localhost:3004
- Payment: http://localhost:3005

## Application Features

### 1. Dashboard (Port 3001)
- Sales statistics with cards
- Interactive sales chart
- Recent orders table
- Real-time data visualization

### 2. Product (Port 3002)
- Product catalog with grid layout
- Product detail view
- Add to cart functionality
- Product filtering and search

### 3. Layout (Port 3003)
- Shared Header with navigation
- User authentication status
- Responsive Footer with links
- Consistent branding across modules

### 4. Login (Port 3004)
- User authentication
- Form validation
- Demo login option
- Redirect to dashboard on success

### 5. Payment (Port 3005)
- Payment method management
- Payment form with validation
- Transaction history
- Secure payment processing

## Micro Frontend Architecture

This application uses **Webpack Module Federation** to implement micro frontends:

- **Container (Shell)**: Orchestrates all micro frontends
- **Independent Deployment**: Each module can be developed and deployed separately
- **Shared Dependencies**: React, Redux, and React Router are shared
- **Runtime Integration**: Modules are loaded at runtime, not build time

## Tech Stack

- **React 18**: UI library
- **Redux Toolkit**: State management
- **React Router**: Navigation
- **Webpack 5**: Module Federation
- **CSS**: Styling

## Troubleshooting

### Port Already in Use
If a port is already in use, you can change it in the respective `webpack.config.js` file.

### Module Not Loading
Ensure all modules are running. The container needs all remote modules to be available.

### Clear Cache
If you experience issues, try:
```bash
rm -rf node_modules
rm -rf */node_modules
npm run install:all
```

## Development Tips

1. **Hot Reload**: All modules support hot module replacement
2. **Redux DevTools**: Install Redux DevTools extension for debugging
3. **Module Independence**: Each module can be developed independently
4. **Shared State**: Use Redux for cross-module state management

## Production Build

To build all modules for production:

```bash
cd container && npm run build
cd ../dashboard && npm run build
cd ../product && npm run build
cd ../layout && npm run build
cd ../login && npm run build
cd ../payment && npm run build
```

## Next Steps

- Add authentication service
- Implement real API integration
- Add tests for each module
- Set up CI/CD pipeline
- Add error boundaries
- Implement logging and monitoring
