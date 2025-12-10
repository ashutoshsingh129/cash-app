# Running Frontend and Backend Together

This guide shows you how to run both the frontend (React) and backend (Node.js) servers.

## Prerequisites

1. **PostgreSQL** must be running
2. **Node.js** installed (v14+)
3. **npm** or **yarn** installed

## Quick Start (Recommended)

### Option 1: Using Separate Terminals (Easiest)

#### Terminal 1 - Backend:
```bash
cd backend
npm install
npm run dev
```

#### Terminal 2 - Frontend:
```bash
# In the root cashapp directory
npm install
npm start
```

### Option 2: Using Concurrently (Single Command)

Install concurrently in the root directory:
```bash
npm install --save-dev concurrently
```

Then run both:
```bash
npm run dev
```

## Step-by-Step Setup

### 1. Set Up Backend Environment

Create `backend/.env` file:

```env
# Stripe Configuration
STRIPE_SECRET_KEY=sk_test_your_secret_key_here
STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
STRIPE_WEBHOOK_SECRET=whsec_your_webhook_secret_here

# Server Configuration
PORT=5000
FRONTEND_URL=http://localhost:3000

# Database Configuration (PostgreSQL)
DB_USER=postgres
DB_HOST=localhost
DB_NAME=merchant_onboarding
DB_PASSWORD=password
DB_PORT=5432

# Environment
NODE_ENV=development
```

### 2. Set Up Frontend Environment

Create `.env` file in the root `cashapp/` directory:

```env
# Stripe Configuration (Publishable Key Only)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here

# Backend API URL
REACT_APP_API_BASE_URL=http://localhost:5000/api

# Optional
REACT_APP_ENVIRONMENT=development
REACT_APP_APP_NAME=Stripe CashApp
REACT_APP_VERSION=1.0.0
```

### 3. Install Dependencies

#### Backend:
```bash
cd backend
npm install
```

#### Frontend:
```bash
# In root cashapp directory
npm install
```

### 4. Start PostgreSQL

Using Docker:
```bash
docker run -d -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=merchant_onboarding \
  --name stripe-postgres \
  postgres:15
```

Or use your local PostgreSQL installation.

### 5. Run Both Servers

#### Method A: Separate Terminals (Recommended for Development)

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```

You should see:
```
✅ Database connected successfully
✅ Database tables initialized successfully
🚀 Backend server running on port 5000
📡 Webhook endpoint: http://localhost:5000/api/webhooks/stripe
💳 Payment API: http://localhost:5000/api/payments
```

**Terminal 2 - Frontend:**
```bash
# In root cashapp directory
npm start
```

You should see:
```
Compiled successfully!
You can now view cashapp in the browser.
  Local:            http://localhost:3000
```

#### Method B: Using Concurrently (Single Terminal)

Add to root `package.json`:
```json
{
  "scripts": {
    "dev": "concurrently \"npm run dev:backend\" \"npm run dev:frontend\"",
    "dev:backend": "cd backend && npm run dev",
    "dev:frontend": "npm start"
  }
}
```

Then run:
```bash
npm run dev
```

## Verification

1. **Backend Health Check:**
   ```bash
   curl http://localhost:5000/health
   ```
   Should return: `{"status":"ok","timestamp":"..."}`

2. **Frontend:**
   Open browser: http://localhost:3000

3. **Test API Connection:**
   - Frontend should be able to fetch merchants
   - Check browser console for any API errors

## Troubleshooting

### Backend won't start

- **PostgreSQL not running:**
  ```bash
  # Check if PostgreSQL is running
  pg_isready
  
  # Or check Docker container
  docker ps | grep postgres
  ```

- **Database connection error:**
  - Verify credentials in `backend/.env`
  - Check PostgreSQL is accessible on port 5432
  - Ensure database `merchant_onboarding` exists

- **Port 5000 already in use:**
  ```bash
  # Find process using port 5000
  lsof -i :5000
  # Kill it or change PORT in backend/.env
  ```

### Frontend won't start

- **Port 3000 already in use:**
  ```bash
  # Find process using port 3000
  lsof -i :3000
  # Kill it or set PORT=5000 in .env
  ```

- **API connection errors:**
  - Verify `REACT_APP_API_BASE_URL` in frontend `.env`
  - Ensure backend is running on port 5000
  - Check CORS settings in backend

### Database errors

- **Tables not created:**
  - Check backend logs for initialization errors
  - Verify database user has CREATE TABLE permissions
  - Manually run SQL if needed (see `POSTGRESQL_MIGRATION.md`)

## Development Workflow

1. **Start PostgreSQL** (if using Docker, it should auto-start)
2. **Start Backend** - `cd backend && npm run dev`
3. **Start Frontend** - `npm start` (in root)
4. **Make changes** - Both servers auto-reload
5. **Test** - Frontend at http://localhost:3000

## Production Build

### Backend:
```bash
cd backend
NODE_ENV=production npm start
```

### Frontend:
```bash
npm run build
# Serve the build folder with a static server
```

## Useful Commands

### Backend:
- `npm run dev` - Development with auto-reload
- `npm start` - Production mode

### Frontend:
- `npm start` - Development server
- `npm run build` - Production build
- `npm test` - Run tests

## Ports

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000/api
- **Backend Health:** http://localhost:5000/health
- **PostgreSQL:** localhost:5432

## Next Steps

1. ✅ Both servers running
2. ✅ Test payment flow
3. ✅ Set up webhooks (see `CASH_APP_PAY_WEBHOOKS.md`)
4. ✅ Enable Cash App Pay in Stripe Dashboard
