# Backend & Frontend Separation Guide

## Architecture Overview

This project now follows a proper separation of concerns:

```
┌─────────────────┐         ┌─────────────────┐         ┌─────────────────┐
│   Frontend      │         │    Backend      │         │     Stripe      │
│   (React)       │────────▶│   (Node.js)     │────────▶│      API        │
│                 │         │                 │         │                 │
│ - UI Components │         │ - Payment Logic │         │ - Payment      │
│ - Stripe.js     │         │ - Secret Keys   │         │   Processing   │
│ - State Mgmt    │         │ - Webhooks      │         │ - Webhooks     │
│ - API Calls     │         │ - Database      │         │                 │
└─────────────────┘         └─────────────────┘         └─────────────────┘
```

## Frontend Responsibilities

### ✅ What Frontend Does

1. **UI/UX**
   - Product selection
   - Custom checkout screens
   - Payment success/failure pages
   - User interactions

2. **Stripe.js Operations (Publishable Key Only)**
   - `stripe.confirmCashAppPayment()` - Triggers Cash App Pay flow
   - Payment Element rendering (if needed)
   - Client-side payment confirmation

3. **API Communication**
   - Calls backend APIs to create payment intents
   - Fetches payment status
   - Retrieves merchant data

4. **State Management**
   - Redux for global state
   - Local component state
   - Form handling

### ❌ What Frontend Does NOT Do

- ❌ Never uses Stripe secret keys
- ❌ Never creates payment intents directly
- ❌ Never processes webhooks
- ❌ Never accesses database directly

## Backend Responsibilities

### ✅ What Backend Does

1. **Payment Intent Creation**
   - Creates payment intents with secret key
   - Handles connected account logic
   - Manages payment method types

2. **Webhook Processing**
   - Receives Stripe webhook events
   - Verifies webhook signatures
   - Updates payment status in database
   - Triggers business logic (emails, notifications, etc.)

3. **Database Operations**
   - Saves payment records
   - Updates payment status
   - Manages merchant data
   - Payment history

4. **Security**
   - Keeps secret keys secure
   - Validates webhook signatures
   - Input validation
   - CORS configuration

### ❌ What Backend Does NOT Do

- ❌ Never renders UI
- ❌ Never uses publishable key for payment operations
- ❌ Never exposes secret keys to frontend

## File Structure

### Frontend (`src/`)

```
src/
├── components/              # UI Components
│   ├── CustomerCheckout/   # Cash App Pay checkout
│   ├── PaymentForm/        # Payment form
│   └── PaymentSuccess/     # Success page
├── services/
│   ├── stripeService.ts    # Stripe.js (publishable key only)
│   └── backendApi.ts       # Backend API calls
├── store/                  # Redux state management
└── types/                  # TypeScript types
```

### Backend (`backend/`)

```
backend/
├── server.js               # Main server
├── routes/                 # API routes
│   ├── payments.js
│   ├── merchants.js
│   └── webhooks.js
├── controllers/            # Business logic
│   ├── paymentController.js
│   ├── merchantController.js
│   └── webhookController.js
├── models/                 # Database models
│   ├── Payment.js
│   └── Merchant.js
└── config/                 # Configuration
    └── database.js
```

## API Flow

### 1. Customer Checkout (Cash App Pay)

```
Frontend                          Backend                          Stripe
   │                                 │                                │
   │── POST /api/payments/          │                                │
   │   create-intent ───────────────▶│                                │
   │                                 │── Create Payment Intent ──────▶│
   │                                 │                                │
   │                                 │◀── client_secret ──────────────│
   │◀── { clientSecret } ───────────│                                │
   │                                 │                                │
   │── stripe.confirmCashAppPayment()│                                │
   │   (clientSecret) ───────────────┼──────────────────────────────▶│
   │                                 │                                │
   │                                 │                                │
   │◀── Payment Complete ───────────┼───────────────────────────────│
   │                                 │                                │
   │                                 │◀── Webhook Event ──────────────│
   │                                 │                                │
   │                                 │── Update DB ───────────────────▶│
```

### 2. Platform Collection (Cards)

```
Frontend                          Backend                          Stripe
   │                                 │                                │
   │── POST /api/payments/create ──▶│                                │
   │                                 │── Create Payment Intent ──────▶│
   │                                 │   (with on_behalf_of)          │
   │                                 │                                │
   │                                 │◀── Payment Intent ─────────────│
   │                                 │                                │
   │                                 │── Save to DB ─────────────────▶│
   │                                 │                                │
   │◀── { payment } ─────────────────│                                │
```

## Environment Variables

### Frontend (`.env`)

```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
REACT_APP_API_BASE_URL=http://localhost:3001/api
```

### Backend (`.env`)

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
MONGODB_URI=mongodb://localhost:27017/stripe-payments
PORT=3001
FRONTEND_URL=http://localhost:3000
```

## Key Services

### Frontend: `backendApi.ts`

```typescript
// Calls backend APIs
backendApiService.createCustomerCheckoutPaymentIntent(data)
backendApiService.createPayment(data)
backendApiService.getPayments()
```

### Frontend: `stripeService.ts`

```typescript
// Only Stripe.js operations (publishable key)
getStripe() // Returns Stripe instance
```

### Backend: `paymentController.js`

```javascript
// Handles payment intent creation
createPaymentIntent() // Customer checkout
createPayment() // Platform collection
```

### Backend: `webhookController.js`

```javascript
// Handles Stripe webhooks
handleStripeWebhook() // Verifies and processes events
```

## Security Best Practices

### Frontend

✅ Use publishable key only
✅ Validate user input
✅ Sanitize data before sending
✅ Use HTTPS in production
✅ Implement error handling

### Backend

✅ Never expose secret keys
✅ Verify webhook signatures
✅ Validate all inputs
✅ Use environment variables
✅ Implement rate limiting
✅ Use HTTPS in production
✅ Log security events

## Testing

### Frontend Testing

```bash
# Start frontend
cd cashapp
npm start
```

### Backend Testing

```bash
# Start backend
cd backend
npm run dev
```

### Test Payment Flow

1. Frontend: Select merchant and amount
2. Frontend: Choose Cash App Pay
3. Frontend: Calls backend API to create payment intent
4. Backend: Creates payment intent on connected account
5. Frontend: Receives client secret
6. Frontend: Calls `stripe.confirmCashAppPayment()`
7. Stripe: Shows Cash App UI
8. Customer: Completes payment
9. Stripe: Sends webhook to backend
10. Backend: Updates payment status in database

## Migration Notes

If you were using direct Stripe API calls in frontend:

1. ✅ Replace `stripeService.createPaymentIntent()` → `backendApiService.createCustomerCheckoutPaymentIntent()`
2. ✅ Replace `stripeService.createPayment()` → `backendApiService.createPayment()`
3. ✅ Keep `getStripe()` for `confirmCashAppPayment()`
4. ✅ Update Redux slices to use `backendApiService`
5. ✅ Remove secret key from frontend `.env`

## Troubleshooting

### Frontend can't connect to backend

- Check `REACT_APP_API_BASE_URL` in frontend `.env`
- Ensure backend is running on correct port
- Check CORS configuration in backend

### Webhooks not working

- Verify `STRIPE_WEBHOOK_SECRET` in backend `.env`
- Check webhook endpoint is publicly accessible
- Use Stripe CLI for local testing

### Payment intents failing

- Verify merchant has valid Stripe account
- Check connected account is active
- Ensure Cash App Pay is enabled in Stripe Dashboard

## Next Steps

1. ✅ Set up backend server
2. ✅ Configure environment variables
3. ✅ Set up MongoDB database
4. ✅ Configure webhook endpoint
5. ✅ Test payment flow
6. ✅ Deploy to production
