# Port Change: 3001 → 5000

The backend server port has been changed from **3001** to **5000**.

## What Changed

### Backend
- Default port: `3001` → `5000`
- Health check: `http://localhost:5000/health`
- API base: `http://localhost:5000/api`

### Frontend
- Default API URL: `http://localhost:3001/api` → `http://localhost:5000/api`

## Update Your Environment Variables

### Backend (`backend/.env`)
```env
PORT=5000
```

### Frontend (`.env` in root)
```env
REACT_APP_API_BASE_URL=http://localhost:5000/api
```

## Restart Required

After updating environment variables:
1. Stop both servers (Ctrl+C)
2. Restart backend: `cd backend && npm run dev`
3. Restart frontend: `npm start`

## Verify

Test the backend:
```bash
curl http://localhost:5000/health
```

Or use the npm script:
```bash
npm run test:backend
```

## All Updated Endpoints

- Health: `http://localhost:5000/health`
- Merchants: `http://localhost:5000/api/merchants`
- Payments: `http://localhost:5000/api/payments`
- Webhooks: `http://localhost:5000/api/webhooks/stripe`
