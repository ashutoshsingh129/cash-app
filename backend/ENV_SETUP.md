# Backend Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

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

## Getting Your Keys

1. **Stripe Secret Key**: Dashboard → Developers → API keys → Secret key
2. **Stripe Publishable Key**: Dashboard → Developers → API keys → Publishable key
3. **Webhook Secret**: Dashboard → Developers → Webhooks → Add endpoint → Copy signing secret

## Local Development

For local webhook testing, use Stripe CLI:

```bash
stripe listen --forward-to localhost:5000/api/webhooks/stripe
```

This will give you a webhook secret starting with `whsec_` - use this for `STRIPE_WEBHOOK_SECRET` in development.
