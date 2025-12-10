# Cash App Pay Implementation Guide

## Overview

This implementation follows Stripe's recommended flow for Cash App Pay, using `stripe.confirmCashAppPayment()` to handle the Cash App payment UI automatically.

## Architecture

```
Customer → Frontend (React) → Backend (Stripe API) → Stripe → Cash App Pay Network
                                                              ↓
                                                         Webhooks → Backend
```

## Key Components

### 1. Payment Intent Creation (`stripeService.ts`)

The `createCustomerCheckoutPaymentIntent()` method creates a payment intent directly on the merchant's connected account:

```typescript
// Creates payment intent on connected account using Stripe-Account header
// Payment goes directly to merchant (Customer → Merchant flow)
const response = await this.makeStripeApiCall(
    '/payment_intents',
    'POST',
    paymentIntentData,
    stripeAccountId  // Connected account ID
);
```

**Key Points:**
- Uses `Stripe-Account` header (not `on_behalf_of`)
- Payment goes directly to merchant
- Supports Cash App Pay payment method type

### 2. Customer Checkout Component (`CustomerCheckout.tsx`)

Uses `stripe.confirmCashAppPayment()` to trigger Cash App Pay flow:

```typescript
const result = await stripe.confirmCashAppPayment(clientSecret, {
    return_url: `${window.location.origin}/payment-success?...`
});
```

**What Stripe Handles:**
- Mobile: Opens Cash App app automatically
- Desktop: Shows QR code for scanning
- Payment confirmation
- Deep linking back to your app

### 3. Payment Success Page (`PaymentSuccess.tsx`)

Handles the return URL when customers complete payment:
- Verifies payment status
- Shows success/error messages
- Provides navigation back to app

### 4. Payment Form Integration (`PaymentForm.tsx`)

Routes Cash App Pay to customer checkout flow:
- Detects when Cash App Pay is selected
- Shows customer checkout component
- Prevents Cash App Pay in platform collection flow

## Flow Diagram

```
1. User selects Cash App Pay
   ↓
2. PaymentForm → CustomerCheckout component
   ↓
3. Create Payment Intent (on merchant's connected account)
   ↓
4. User clicks "Pay with Cash App"
   ↓
5. stripe.confirmCashAppPayment() called
   ↓
6. Stripe shows Cash App UI:
   - Mobile: Opens Cash App
   - Desktop: Shows QR code
   ↓
7. Customer completes payment in Cash App
   ↓
8. Stripe redirects to return_url
   ↓
9. PaymentSuccess page shows result
   ↓
10. Webhook confirms payment (production)
```

## Setup Steps

### 1. Enable Cash App Pay in Stripe Dashboard

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Settings** → **Payment Methods**
3. Under **Wallets**, enable **Cash App Pay**
4. Save changes

### 2. Environment Variables

Ensure your `.env` file has:

```env
REACT_APP_STRIPE_PUBLISHABLE_KEY=pk_test_...
REACT_APP_STRIPE_SECRET_KEY=sk_test_...
```

### 3. Test the Flow

1. Select a merchant
2. Enter amount (in cents)
3. Select "Cash App Pay (Customer Checkout)"
4. Click "Collect Payment"
5. Click "Pay with Cash App"
6. Complete payment in Cash App (or test mode simulation)

## Important Notes

### Customer → Merchant Flow Only

Cash App Pay **only works** for:
- ✅ Customer → Merchant payments
- ❌ NOT for Platform → Merchant
- ❌ NOT for Merchant → Platform

### USD Currency Only

Cash App Pay only supports USD. The implementation enforces this:
- Currency auto-sets to USD when Cash App Pay is selected
- Validation prevents non-USD currencies

### Webhooks Are Required

For production, you **must** implement webhooks:
- `payment_intent.succeeded`
- `payment_intent.payment_failed`
- `payment_intent.canceled`

See `CASH_APP_PAY_WEBHOOKS.md` for detailed webhook setup.

### Connected Accounts

For payments on connected accounts:
- Payment intent is created on the merchant's account
- Uses `Stripe-Account` header
- Payment goes directly to merchant
- No platform intermediary

## Testing

### Test Mode

In Stripe test mode:
- Cash App Pay shows a simulated UI
- No real Cash App account needed
- Test with test card numbers

### Production Mode

In production:
- Real Cash App accounts required
- Customers must have Cash App installed
- QR codes work on desktop
- Deep linking works on mobile

## Code Structure

```
src/
├── components/
│   ├── CustomerCheckout/
│   │   └── CustomerCheckout.tsx  # Main checkout component
│   ├── PaymentSuccess/
│   │   └── PaymentSuccess.tsx    # Return URL handler
│   └── PaymentForm/
│       └── PaymentForm.tsx        # Payment form with routing
├── services/
│   └── stripeService.ts          # Payment intent creation
└── types/
    └── index.ts                  # TypeScript types
```

## API Methods

### `createCustomerCheckoutPaymentIntent()`

Creates payment intent on connected account for Cash App Pay.

**Parameters:**
- `checkoutData`: CustomerCheckoutData
  - `merchantId`: Connected account ID
  - `amount`: Amount in cents
  - `currency`: Must be 'usd'
  - `paymentMethod`: 'cashapp'
  - `description`: Optional

**Returns:**
- `clientSecret`: For `confirmCashAppPayment()`
- `paymentIntentId`: For tracking

## Error Handling

The implementation handles:
- Missing Stripe keys
- Invalid merchant accounts
- Non-USD currency attempts
- Payment failures
- Network errors

## Security Considerations

1. **Never expose secret keys** in frontend code
2. **Verify webhook signatures** in production
3. **Use HTTPS** for all webhook endpoints
4. **Validate payment status** via webhooks, not just return_url
5. **Implement idempotency** for webhook processing

## Troubleshooting

### "Cash App Pay is only available for customer checkout"
- Cash App Pay cannot be used in platform collection flow
- Use customer checkout flow instead

### "Cash App Pay only supports USD currency"
- Currency must be USD
- Implementation auto-sets to USD when Cash App Pay is selected

### Payment not completing
- Check Stripe Dashboard for payment intent status
- Verify webhook endpoint is working
- Check browser console for errors
- Ensure Cash App Pay is enabled in Stripe Dashboard

## Next Steps

1. ✅ Enable Cash App Pay in Stripe Dashboard
2. ✅ Test the flow in test mode
3. ⚠️ Implement webhook handler (see `CASH_APP_PAY_WEBHOOKS.md`)
4. ⚠️ Set up production webhook endpoint
5. ⚠️ Test with real Cash App accounts
6. ⚠️ Deploy to production

## Resources

- [Stripe Cash App Pay Docs](https://stripe.com/docs/payments/cash-app-pay)
- [confirmCashAppPayment API](https://stripe.com/docs/js/payment_intents/confirm_cash_app_payment)
- [Webhooks Guide](./CASH_APP_PAY_WEBHOOKS.md)
