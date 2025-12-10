# Quick Start Guide

Get both frontend and backend running in 5 minutes!

## Prerequisites Check

```bash
# Check Node.js version (should be 14+)
node --version

# Check npm
npm --version

# Check if PostgreSQL is running
pg_isready
# OR if using Docker
docker ps | grep postgres
```

## Step 1: Install Dependencies

### Backend:
```bash
cd backend
npm install
```

### Frontend:
```bash
# Go back to root directory
cd ..
npm install
```

## Step 2: Set Up Environment Variables

### Backend (`backend/.env`):
```env
STRIPE_SECRET_KEY=sk_test_your_key
STRIPE_PUBLISHABLE_KEY=pk_test_your_key
STRIPE_WEBHOOK_SECRET=whsec_your_secret
PORT=5000
FRONTEND_URL=http://localhost:3000
DB_USER=postgres
DB_HOST=localhost
DB_NAME=merchant_onboarding
DB_PASSWORD=password
DB_PORT=5432
NODE_ENV=development
```

### Frontend (`.env` in root):
```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_key
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_ENVIRONMENT=development
```

## Step 3: Start PostgreSQL

**Using Docker:**
```bash
docker run -d -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=merchant_onboarding \
  --name stripe-postgres \
  postgres:15
```

**Or use your local PostgreSQL** (make sure it's running)

## Step 4: Run Both Servers

### Option A: Single Command (After installing concurrently)
```bash
npm run dev
```

### Option B: Two Terminals

**Terminal 1:**
```bash
cd backend
npm run dev
```

**Terminal 2:**
```bash
# In root directory
npm start
```

## Step 5: Verify

1. **Backend:** http://localhost:5000/health
2. **Frontend:** http://localhost:3000

## That's It! 🎉

You should now see:
- ✅ Backend running on port 5000
- ✅ Frontend running on port 3000
- ✅ Database connected
- ✅ Tables created automatically

## Troubleshooting

**Backend won't start?**
- Check PostgreSQL is running
- Verify database credentials in `backend/.env`

**Frontend can't connect to backend?**
- Ensure backend is running
- Check `REACT_APP_API_BASE_URL` in frontend `.env`

**Need help?** See `RUNNING_BOTH.md` for detailed instructions.
