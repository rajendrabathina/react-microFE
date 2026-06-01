# Micro Frontend Application with React and Redux

This is a sample micro frontend application demonstrating the Module Federation pattern with React and Redux.

## Architecture

The application consists of:
- **Container (Shell)**: Main orchestrator running on port 3010
- **Dashboard**: Dashboard module on port 3001
- **Product**: Product catalog module on port 3002
- **Header/Footer**: Shared layout components on port 3003
- **Login**: Authentication module on port 3004
- **Payment**: Payment processing module on port 3005

## Tech Stack
- React 18
- Redux Toolkit
- Webpack 5 Module Federation
- React Router

## Getting Started

### Quick Start (Single Command)
```bash
# 1. Install all dependencies (first time only)
npm run install:all

# 2. Start all micro frontends and the main application
npm run start:all
```

### Access the Application
Open http://localhost:3010 in your browser

### Manual Start (Alternative)
If you prefer to run each module separately:
```bash
# Terminal 1 - Container
cd container && npm start

# Terminal 2 - Dashboard
cd dashboard && npm start

# Terminal 3 - Product
cd product && npm start

# Terminal 4 - Header/Footer
cd layout && npm start

# Terminal 5 - Login
cd login && npm start

# Terminal 6 - Payment
cd payment && npm start
```

## Module Federation

Each micro frontend exposes specific components:
- **Dashboard**: `./Dashboard` component
- **Product**: `./ProductList`, `./ProductDetail` components
- **Layout**: `./Header`, `./Footer` components
- **Login**: `./Login` component
- **Payment**: `./Payment`, `./PaymentForm` components

## Redux State Management

Each module has its own Redux store that can be integrated with the container's global store.
