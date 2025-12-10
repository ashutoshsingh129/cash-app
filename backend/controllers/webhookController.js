/**
 * Webhook Controller
 * Handles Stripe webhook events for payment status updates
 * No database operations - just logs events
 */

require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Handle Stripe Webhook Events
 * Verifies signature and processes payment status updates
 */
exports.handleStripeWebhook = async (req, res) => {
    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event;

    try {
        // Verify webhook signature
        event = stripe.webhooks.constructEvent(
            req.body,
            sig,
            webhookSecret
        );
    } catch (err) {
        console.error('Webhook signature verification failed:', err.message);
        return res.status(400).send(`Webhook Error: ${err.message}`);
    }

    // Handle the event
    try {
        switch (event.type) {
            case 'payment_intent.succeeded':
                await handlePaymentIntentSucceeded(event.data.object);
                break;

            case 'payment_intent.payment_failed':
                await handlePaymentIntentFailed(event.data.object);
                break;

            case 'payment_intent.canceled':
                await handlePaymentIntentCanceled(event.data.object);
                break;

            case 'payment_intent.requires_action':
                await handlePaymentIntentRequiresAction(event.data.object);
                break;

            default:
                console.log(`Unhandled event type: ${event.type}`);
        }

        // Return a response to acknowledge receipt of the event
        res.json({ received: true });

    } catch (error) {
        console.error('Error processing webhook:', error);
        res.status(500).json({ error: 'Webhook processing failed' });
    }
};

/**
 * Handle Payment Intent Succeeded
 */
async function handlePaymentIntentSucceeded(paymentIntent) {
    console.log('✅ Payment succeeded:', paymentIntent.id);
    console.log('   Amount:', paymentIntent.amount, paymentIntent.currency);
    console.log('   Merchant:', paymentIntent.on_behalf_of || 'master account');

    // Additional business logic:
    // - Send confirmation email
    // - Update order status (if you have your own order system)
    // - Notify merchant
    // - Trigger fulfillment process
    // - Log to your own system if needed
}

/**
 * Handle Payment Intent Failed
 */
async function handlePaymentIntentFailed(paymentIntent) {
    console.log('❌ Payment failed:', paymentIntent.id);
    console.log('   Amount:', paymentIntent.amount, paymentIntent.currency);
    console.log('   Last payment error:', paymentIntent.last_payment_error?.message || 'Unknown error');

    // Additional business logic:
    // - Send failure notification
    // - Log failure reason
    // - Update order status (if you have your own order system)
}

/**
 * Handle Payment Intent Canceled
 */
async function handlePaymentIntentCanceled(paymentIntent) {
    console.log('⚠️  Payment canceled:', paymentIntent.id);
    console.log('   Amount:', paymentIntent.amount, paymentIntent.currency);

    // Additional business logic:
    // - Update order status
    // - Notify customer
}

/**
 * Handle Payment Intent Requires Action
 */
async function handlePaymentIntentRequiresAction(paymentIntent) {
    console.log('⏳ Payment requires action:', paymentIntent.id);
    console.log('   Next action:', paymentIntent.next_action?.type || 'Unknown');

    // Additional business logic:
    // - Notify customer about required action
    // - Update order status
}
