# Stripe Direct API Integration

The app now makes direct API calls to Stripe's API (`https://api.stripe.com/v1/`) from the frontend.

## Environment Variables Required

Create a `.env` file in the project root:

```env
# Stripe Configuration (REQUIRED)
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_your_publishable_key_here
REACT_APP_STRIPE_SECRET_KEY=sk_test_your_secret_key_here

# Optional Configuration
REACT_APP_ENVIRONMENT=development
REACT_APP_APP_NAME=Stripe CashApp
REACT_APP_VERSION=1.0.0
```

## Getting Your Stripe Keys

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Developers** > **API keys**
3. Copy your **Publishable key** (starts with `pk_test_` or `pk_live_`)
4. Copy your **Secret key** (starts with `sk_test_` or `sk_live_`)

## Security Note

⚠️ **IMPORTANT**: Using the secret key in frontend code is a security risk. In production, you should:
- Use a backend server to handle secret key operations
- Only use the publishable key in frontend code
- Keep secret keys on the server side only

For development and testing purposes, this setup works, but for production, consider moving secret key operations to a backend.

## API Endpoints Used

The app directly calls Stripe's REST API:

- `GET /v1/accounts` - List connected accounts (merchants)
- `GET /v1/accounts/:id` - Get account details
- `POST /v1/accounts` - Create connected account
- `GET /v1/payment_intents` - List payment intents
- `GET /v1/payment_intents/:id` - Get payment intent
- `POST /v1/payment_intents` - Create payment intent

## How It Works

1. All API calls are made directly to `https://api.stripe.com/v1/`
2. The secret key is used for authentication via Bearer token
3. Responses are transformed to match the app's data structure
4. Error handling provides user-friendly messages

## Testing

1. Set up your `.env` file with test keys
2. Restart the React development server
3. The app will now make direct calls to Stripe
4. Check the browser console for any API errors

## Common Issues

### "Stripe secret key is required"
- Make sure you've set `REACT_APP_STRIPE_SECRET_KEY` in your `.env` file
- Restart the development server after adding environment variables

### API Errors
- Check that your Stripe keys are valid
- Ensure you're using test keys (`sk_test_`, `pk_test_`) for development
- Verify your Stripe account has the necessary permissions

