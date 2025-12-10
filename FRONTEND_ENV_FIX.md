# Frontend Still Using Port 3001 - Fix Guide

If your frontend is still pointing to `http://localhost:3001/api`, follow these steps:

## Step 1: Check Your .env File

Create or update `.env` file in the **root** `cashapp/` directory (not in `backend/`):

```env
REACT_APP_API_BASE_URL=http://localhost:5000/api
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_key_here
REACT_APP_ENVIRONMENT=development
```

## Step 2: Verify .env File Location

The `.env` file must be in:
```
cashapp/
  ├── .env          ← HERE (root directory)
  ├── src/
  ├── backend/
  └── package.json
```

**NOT** in:
- `cashapp/backend/.env` (that's for backend)
- `cashapp/src/.env` (won't work)

## Step 3: Restart Frontend Server

**Important:** React apps only read `.env` files when they start. You MUST restart:

```bash
# Stop the frontend (Ctrl+C)
# Then restart
npm start

# Or if using concurrently
npm run dev
```

## Step 4: Check Browser Console

After restarting, open browser console (F12) and look for:
```
🔗 Backend API Base URL: http://localhost:5000/api
```

If you see `3001`, the `.env` file still has the old value.

## Step 5: Clear Browser Cache

Sometimes browsers cache API calls:
1. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
2. Or clear browser cache
3. Or use incognito/private window

## Step 6: Verify Environment Variable

Check what the app is actually using:

1. Open browser console
2. Type: `process.env.REACT_APP_API_BASE_URL`
3. It should show: `"http://localhost:5000/api"`

If it shows `undefined`, the `.env` file isn't being loaded.

## Common Issues

### Issue 1: .env File Not Found
**Solution:** Create `.env` file in root directory

### Issue 2: Wrong Variable Name
**Solution:** Must be `REACT_APP_API_BASE_URL` (not `API_BASE_URL`)

### Issue 3: Server Not Restarted
**Solution:** Always restart after changing `.env`

### Issue 4: Multiple .env Files
**Solution:** Check for:
- `.env`
- `.env.local`
- `.env.development`
- `.env.development.local`

React loads them in this order (later ones override earlier ones).

## Quick Fix Command

```bash
# In root cashapp directory
echo "REACT_APP_API_BASE_URL=http://localhost:5000/api" > .env
echo "REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_key" >> .env

# Then restart
npm start
```

## Verify It's Working

1. Check browser console for: `🔗 Backend API Base URL: http://localhost:5000/api`
2. Check Network tab in DevTools - API calls should go to port 5000
3. Test: `curl http://localhost:5000/api/merchants` should work

## Still Not Working?

1. Delete `node_modules/.cache` folder
2. Restart your computer (sometimes helps with environment variables)
3. Check if there's a `.env.local` file overriding your settings
4. Make sure you're editing the `.env` in the root directory, not a subdirectory
