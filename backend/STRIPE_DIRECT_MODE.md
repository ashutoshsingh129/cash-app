# Stripe Direct Mode (No Database)

The backend now fetches all data directly from Stripe API instead of using a database.

## What Changed

### ✅ Removed Database Operations
- No more `merchants` table
- No more `payments` table
- No database saves for merchants or payments

### ✅ Direct Stripe API Calls
- **Merchants**: Fetched from `stripe.accounts.list()`
- **Payments**: Fetched from `stripe.paymentIntents.list()`
- **Merchant Details**: Fetched from `stripe.accounts.retrieve()`
- **Payment Details**: Fetched from `stripe.paymentIntents.retrieve()`

## How It Works

### Merchants
- `GET /api/merchants` → Calls `stripe.accounts.list()`
- `GET /api/merchants/:id` → Calls `stripe.accounts.retrieve(id)`
- `POST /api/merchants` → Calls `stripe.accounts.create()`

### Payments
- `GET /api/payments` → Calls `stripe.paymentIntents.list()`
- `GET /api/payments/:id` → Calls `stripe.paymentIntents.retrieve(id)`
- `POST /api/payments/create-intent` → Creates payment intent on Stripe
- `POST /api/payments/create` → Creates payment intent on Stripe

### Merchant IDs
- **Important**: `merchantId` is now the Stripe account ID directly
- Example: `acct_1234567890` (not a database ID)

## API Response Format

### Merchant Response
```json
{
  "id": "acct_1234567890",
  "stripeAccountId": "acct_1234567890",
  "name": "Business Name",
  "email": "merchant@example.com",
  "businessName": "Business Name",
  "isActive": true,
  "createdAt": "2024-01-20T10:30:00.000Z"
}
```

### Payment Response
```json
{
  "id": "pi_1234567890",
  "stripePaymentIntentId": "pi_1234567890",
  "merchantId": "acct_1234567890",
  "merchantName": "Business Name",
  "amount": 5000,
  "currency": "usd",
  "status": "succeeded",
  "paymentMethod": "cashapp",
  "description": "Payment description",
  "createdAt": "2024-01-20T10:30:00.000Z"
}
```

## Webhooks

Webhooks still work but don't update a database. They:
- Log payment events
- Can trigger your business logic
- Can send notifications
- Can update your own order system (if you have one)

## Benefits

✅ **No Database Setup Required** - Just Stripe API keys
✅ **Always Up-to-Date** - Data comes directly from Stripe
✅ **Simpler Architecture** - Fewer moving parts
✅ **Real-time Data** - No sync issues

## Limitations

⚠️ **No Custom Fields** - Can't add custom data to merchants/payments
⚠️ **Stripe Rate Limits** - API calls are subject to Stripe's rate limits
⚠️ **No Offline Access** - Requires internet connection to Stripe

## Environment Variables

You only need:
```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_PUBLISHABLE_KEY=pk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
PORT=5000
FRONTEND_URL=http://localhost:3000
```

**No database variables needed!**

## Testing

Test the endpoints:
```bash
# Get merchants from Stripe
curl http://localhost:5000/api/merchants

# Get payments from Stripe
curl http://localhost:5000/api/payments

# Get specific merchant
curl http://localhost:5000/api/merchants/acct_1234567890
```

## Migration Notes

If you had merchants/payments in database:
- They won't be accessible anymore
- Use Stripe Dashboard to see all data
- Create new merchants through the API
- All payments are in Stripe
