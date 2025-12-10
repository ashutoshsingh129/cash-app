# Stripe API Setup Guide

This guide explains how to set up the Stripe CashApp to make real API calls to Stripe.

## Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Stripe Configuration
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
REACT_APP_STRIPE_SECRET_KEY=sk_test_your_secret_key_here

# API Configuration
REACT_APP_API_BASE_URL=http://localhost:3001/api
REACT_APP_ENVIRONMENT=development
REACT_APP_APP_NAME=Stripe CashApp
REACT_APP_VERSION=1.0.0
```

## Getting Your Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Developers** > **API keys**
3. Copy your **Publishable key** (starts with `pk_test_` or `pk_live_`)
4. Copy your **Secret key** (starts with `sk_test_` or `sk_live_`)

**Important:** Never commit your secret key to version control. The secret key should only be used on the backend server.

## Backend API Endpoints Required

The frontend makes API calls to these endpoints. You need to create a backend API that handles these:

### Merchants
- `GET /api/merchants` - Get all merchants
- `GET /api/merchants/:id` - Get merchant by ID
- `POST /api/merchants` - Create a new merchant

### Payments
- `GET /api/payments` - Get all payments
- `GET /api/payments/:id` - Get payment by ID
- `POST /api/payments` - Create a new payment
- `POST /api/payments/create-intent` - Create a payment intent

## Backend Implementation Example

Your backend should use the Stripe Node.js library with your secret key:

```javascript
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

// Example: Get all connected accounts (merchants)
app.get('/api/merchants', async (req, res) => {
  try {
    const accounts = await stripe.accounts.list();
    // Transform Stripe accounts to Merchant format
    res.json({ data: accounts.data, success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Example: Create payment intent
app.post('/api/payments/create-intent', async (req, res) => {
  try {
    const { amount, currency, merchantId } = req.body;
    const paymentIntent = await stripe.paymentIntents.create({
      amount,
      currency,
      // Use on_behalf_of for connected accounts
      on_behalf_of: merchantId,
      transfer_data: {
        destination: merchantId,
      },
    });
    res.json({
      data: {
        clientSecret: paymentIntent.client_secret,
        paymentIntentId: paymentIntent.id,
      },
      success: true,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});
```

## Fallback to Mock Data

If the Stripe keys are not configured or the API is unavailable, the app will automatically fall back to mock data. This allows development without a backend.

## Security Notes

1. **Never expose your secret key** in the frontend code
2. Always use environment variables for sensitive keys
3. The secret key should only be used on your backend server
4. Use test keys (`pk_test_`, `sk_test_`) for development
5. Use live keys (`pk_live_`, `sk_live_`) only in production

## Testing

1. Set up your `.env` file with test keys
2. Start your backend API server
3. Update `REACT_APP_API_BASE_URL` to point to your backend
4. Restart the React development server
5. The app will now make real API calls to Stripe

