# Troubleshooting Guide

## Common Errors and Solutions

### Frontend Error: "JavaScript heap out of memory" / "Issues checking service aborted"

**Problem:** TypeScript checker running out of memory.

**Solution (Already Applied):**
- Memory limit increased to 4GB in all scripts
- `TSC_COMPILE_ON_ERROR=true` allows compilation with type errors
- Type errors show as warnings but don't block compilation

**If still having issues:**
1. Close other applications to free memory
2. Restart your computer
3. Check available RAM: `free -h` (Linux) or Activity Monitor (Mac)
4. Consider disabling TypeScript checking temporarily (see `MEMORY_FIX.md`)

### Backend Error: "Neither apiKey nor config.authenticator provided"

**Problem:** Stripe secret key is not loaded from environment variables.

**Solution:**
1. Create `backend/.env` file:
   ```bash
   cd backend
   cp .env.example .env
   ```

2. Add your Stripe keys to `backend/.env`:
   ```env
   STRIPE_SECRET_KEY=sk_test_your_actual_key_here
   ```

3. Make sure `dotenv` is loaded BEFORE Stripe initialization (already fixed in code)

4. Restart the backend server

### Frontend Error: "JavaScript heap out of memory"

**Problem:** TypeScript/ESLint checker running out of memory.

**Solution (Already Applied):**
- Increased memory limit to 4GB in `package.json`
- Scripts now use `NODE_OPTIONS=--max_old_space_size=4096`

**If still having issues:**
1. Close other applications to free up memory
2. Disable TypeScript checking temporarily:
   ```json
   // In package.json, change:
   "start": "SKIP_PREFLIGHT_CHECK=true react-scripts start"
   ```

### Database Connection Errors

**Problem:** Cannot connect to PostgreSQL.

**Solutions:**
1. **Check PostgreSQL is running:**
   ```bash
   pg_isready
   # OR
   docker ps | grep postgres
   ```

2. **Verify credentials in `backend/.env`:**
   ```env
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=merchant_onboarding
   DB_PASSWORD=password
   DB_PORT=5432
   ```

3. **Create database if it doesn't exist:**
   ```sql
   CREATE DATABASE merchant_onboarding;
   ```

4. **Test connection:**
   ```bash
   psql -h localhost -U postgres -d merchant_onboarding
   ```

### Port Already in Use

**Backend (Port 5000):**
```bash
# Find process
lsof -i :5000

# Kill process
kill -9 <PID>
```

**Frontend (Port 3000):**
```bash
# Find process
lsof -i :3000

# Kill process
kill -9 <PID>

# OR set different port
PORT=3002 npm start
```

### CORS Errors

**Problem:** Frontend can't connect to backend API.

**Solutions:**
1. Check `FRONTEND_URL` in `backend/.env`:
   ```env
   FRONTEND_URL=http://localhost:3000
   ```

2. Check `REACT_APP_API_BASE_URL` in frontend `.env`:
   ```env
   REACT_APP_API_BASE_URL=http://localhost:5000/api
   ```

3. Verify backend is running on port 5000

### Environment Variables Not Loading

**Backend:**
- Ensure `.env` file is in `backend/` directory
- File should be named exactly `.env` (not `.env.example`)
- Restart server after changing `.env`

**Frontend:**
- Ensure `.env` file is in root `cashapp/` directory
- Variables must start with `REACT_APP_`
- Restart dev server after changing `.env`

### Module Not Found Errors

**Solution:**
```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd ..
rm -rf node_modules package-lock.json
npm install
```

### Webhook Signature Verification Failed

**Problem:** Webhook secret doesn't match.

**Solutions:**
1. Get webhook secret from Stripe CLI:
   ```bash
   stripe listen --forward-to localhost:5000/api/webhooks/stripe
   ```

2. Copy the `whsec_...` secret to `backend/.env`:
   ```env
   STRIPE_WEBHOOK_SECRET=whsec_your_secret_here
   ```

3. Restart backend server

## Quick Fixes

### Reset Everything

```bash
# Stop all processes
pkill -f node

# Clean install
cd backend && rm -rf node_modules && npm install
cd .. && rm -rf node_modules && npm install

# Start fresh
npm run dev
```

### Check Environment Setup

```bash
# Backend
cd backend
cat .env | grep STRIPE_SECRET_KEY

# Frontend
cat .env | grep REACT_APP_API_BASE_URL
```

## Still Having Issues?

1. Check all logs in terminal
2. Verify all environment variables are set
3. Ensure PostgreSQL is running
4. Check network/firewall settings
5. Review error messages carefully
