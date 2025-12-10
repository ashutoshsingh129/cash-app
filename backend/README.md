# Backend Server

Backend API server for Stripe payment processing with Cash App Pay support.

## Features

- ✅ Payment Intent creation (Customer Checkout & Platform Collection)
- ✅ Webhook handling for payment status updates
- ✅ Database persistence (MongoDB)
- ✅ Connected account support
- ✅ Cash App Pay integration

## Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Environment Variables

Copy `.env.example` to `.env` and fill in your values:

```bash
cp .env.example .env
```

Required variables:
- `STRIPE_SECRET_KEY` - Your Stripe secret key
- `STRIPE_WEBHOOK_SECRET` - Webhook signing secret (from Stripe Dashboard)
- `DB_USER`, `DB_HOST`, `DB_NAME`, `DB_PASSWORD`, `DB_PORT` - PostgreSQL connection details
- `PORT` - Server port (default: 5000)
- `FRONTEND_URL` - Frontend URL for CORS

### 3. Start PostgreSQL

Make sure PostgreSQL is running:

```bash
# Using Docker
docker run -d -p 5432:5432 \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=merchant_onboarding \
  postgres:15

# Or using local PostgreSQL
# Make sure PostgreSQL service is running
```

### 4. Run Server

```bash
# Development (with auto-reload)
npm run dev

# Production
npm start
```

## API Endpoints

### Payments

- `POST /api/payments/create-intent` - Create payment intent for customer checkout
- `POST /api/payments/create` - Create payment (platform collection)
- `GET /api/payments` - Get all payments
- `GET /api/payments/:id` - Get payment by ID

### Merchants

- `GET /api/merchants` - Get all merchants
- `GET /api/merchants/:id` - Get merchant by ID
- `POST /api/merchants` - Create merchant (connected account)

### Webhooks

- `POST /api/webhooks/stripe` - Stripe webhook endpoint

## Webhook Setup

1. Install Stripe CLI:
```bash
brew install stripe/stripe-cli/stripe
```

2. Login:
```bash
stripe login
```

3. Forward webhooks to local server:
```bash
stripe listen --forward-to localhost:5000/api/webhooks/stripe
```

4. Copy the webhook signing secret to `.env` as `STRIPE_WEBHOOK_SECRET`

## Project Structure

```
backend/
├── server.js              # Main server file
├── routes/                # API routes
│   ├── payments.js
│   ├── merchants.js
│   └── webhooks.js
├── controllers/           # Route handlers
│   ├── paymentController.js
│   ├── merchantController.js
│   └── webhookController.js
├── models/                 # Database models
│   ├── Payment.js
│   └── Merchant.js
└── config/                 # Configuration
    └── database.js
```

## Security Notes

- ✅ Secret keys are never exposed to frontend
- ✅ Webhook signatures are verified
- ✅ CORS is configured for frontend only
- ✅ Input validation on all endpoints

## Testing

Test the API endpoints using curl or Postman:

```bash
# Health check
curl http://localhost:5000/health

# Create payment intent
curl -X POST http://localhost:5000/api/payments/create-intent \
  -H "Content-Type: application/json" \
  -d '{
    "merchantId": "merchant_id",
    "amount": 5000,
    "currency": "usd",
    "paymentMethod": "cashapp"
  }'
```
