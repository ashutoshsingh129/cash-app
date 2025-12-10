/**
 * Webhook Routes
 * Handles Stripe webhook events
 */

const express = require('express');
const router = express.Router();
const webhookController = require('../controllers/webhookController');

// Stripe webhook endpoint (must be raw body for signature verification)
router.post(
    '/stripe',
    express.raw({ type: 'application/json' }),
    webhookController.handleStripeWebhook
);

module.exports = router;
