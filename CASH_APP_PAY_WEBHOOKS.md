# Cash App Pay Webhooks Setup Guide

## Why Webhooks Are Critical

Cash App Pay payments can be completed in various ways:
- Customer completes payment and returns via `return_url`
- Customer closes browser/app before returning
- Payment is processed asynchronously

**Webhooks ensure you receive payment status updates regardless of user behavior.**

## Required Webhook Events

You must listen for these Stripe webhook events:

### 1. `payment_intent.succeeded`
Triggered when payment is successfully completed.

### 2. `payment_intent.payment_failed`
Triggered when payment fails.

### 3. `payment_intent.canceled`
Triggered when payment is canceled.

## Backend Webhook Handler Example

### Node.js (Express)

```javascript
const express = require('express');
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const app = express();

// Stripe webhook endpoint (must be raw body)
app.post('/webhook', express.raw({type: 'application/json'}), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  let event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  switch (event.type) {
    case 'payment_intent.succeeded':
      const paymentIntent = event.data.object;
      console.log('Payment succeeded:', paymentIntent.id);
      
      // Update your database
      await updateOrderStatus(paymentIntent.id, 'paid');
      
      // For connected accounts, check which merchant
      if (paymentIntent.on_behalf_of) {
        await notifyMerchant(paymentIntent.on_behalf_of, paymentIntent);
      }
      
      break;

    case 'payment_intent.payment_failed':
      const failedPayment = event.data.object;
      console.log('Payment failed:', failedPayment.id);
      
      await updateOrderStatus(failedPayment.id, 'failed');
      break;

    case 'payment_intent.canceled':
      const canceledPayment = event.data.object;
      console.log('Payment canceled:', canceledPayment.id);
      
      await updateOrderStatus(canceledPayment.id, 'canceled');
      break;

    default:
      console.log(`Unhandled event type: ${event.type}`);
  }

  res.json({received: true});
});

app.listen(3001, () => {
  console.log('Webhook server running on port 3001');
});
```

### Python (Flask)

```python
import stripe
from flask import Flask, request, jsonify
import os

stripe.api_key = os.getenv('STRIPE_SECRET_KEY')
app = Flask(__name__)

@app.route('/webhook', methods=['POST'])
def webhook():
    payload = request.get_data()
    sig_header = request.headers.get('Stripe-Signature')
    webhook_secret = os.getenv('STRIPE_WEBHOOK_SECRET')

    try:
        event = stripe.Webhook.construct_event(
            payload, sig_header, webhook_secret
        )
    except ValueError:
        return 'Invalid payload', 400
    except stripe.error.SignatureVerificationError:
        return 'Invalid signature', 400

    if event['type'] == 'payment_intent.succeeded':
        payment_intent = event['data']['object']
        print(f'Payment succeeded: {payment_intent["id"]}')
        # Update your database
        update_order_status(payment_intent['id'], 'paid')
        
    elif event['type'] == 'payment_intent.payment_failed':
        payment_intent = event['data']['object']
        print(f'Payment failed: {payment_intent["id"]}')
        update_order_status(payment_intent['id'], 'failed')

    return jsonify({'status': 'success'}), 200
```

## Setting Up Webhooks in Stripe Dashboard

1. Go to [Stripe Dashboard](https://dashboard.stripe.com/)
2. Navigate to **Developers** → **Webhooks**
3. Click **Add endpoint**
4. Enter your webhook URL (e.g., `https://yourapp.com/webhook`)
5. Select events to listen for:
   - `payment_intent.succeeded`
   - `payment_intent.payment_failed`
   - `payment_intent.canceled`
6. Copy the **Signing secret** (starts with `whsec_`)
7. Add it to your environment variables as `STRIPE_WEBHOOK_SECRET`

## Testing Webhooks Locally

Use Stripe CLI to forward webhooks to your local server:

```bash
# Install Stripe CLI
brew install stripe/stripe-cli/stripe

# Login
stripe login

# Forward webhooks to local server
stripe listen --forward-to localhost:3001/webhook
```

This will give you a webhook signing secret for local testing.

## Handling Connected Accounts

For payments on connected accounts (merchants), the webhook will include:
- `payment_intent.on_behalf_of` - The connected account ID
- `payment_intent.transfer_data.destination` - Where funds are transferred

Example:
```javascript
if (paymentIntent.on_behalf_of) {
  const merchantId = paymentIntent.on_behalf_of;
  // Update merchant's order status
  await updateMerchantOrder(merchantId, paymentIntent.id, 'paid');
}
```

## Security Best Practices

1. **Always verify webhook signatures** - Prevents unauthorized requests
2. **Use HTTPS** - Webhooks must use secure connections
3. **Idempotency** - Handle duplicate webhook events gracefully
4. **Log everything** - Keep audit trail of all webhook events
5. **Rate limiting** - Protect your webhook endpoint from abuse

## Idempotency Example

```javascript
// Store processed webhook IDs to prevent duplicate processing
const processedEvents = new Set();

if (processedEvents.has(event.id)) {
  console.log('Event already processed:', event.id);
  return res.json({received: true});
}

processedEvents.add(event.id);
// Process event...
```

## Production Checklist

- [ ] Webhook endpoint is publicly accessible (HTTPS)
- [ ] Webhook signature verification is implemented
- [ ] All required events are handled
- [ ] Database updates are atomic
- [ ] Error handling and logging are in place
- [ ] Idempotency is handled
- [ ] Webhook secret is stored securely
- [ ] Monitoring/alerting is set up for webhook failures

## Common Issues

### Webhook not received
- Check Stripe Dashboard → Webhooks → Recent events
- Verify endpoint URL is correct and accessible
- Check server logs for errors

### Signature verification fails
- Ensure you're using the correct webhook secret
- Make sure request body is raw (not parsed JSON)
- Check that you're reading the entire request body

### Duplicate events
- Implement idempotency checks
- Use event ID to track processed events

## Additional Resources

- [Stripe Webhooks Guide](https://stripe.com/docs/webhooks)
- [Webhook Security](https://stripe.com/docs/webhooks/signatures)
- [Testing Webhooks](https://stripe.com/docs/webhooks/test)
