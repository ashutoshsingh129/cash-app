/**
 * Payment Routes
 * Handles payment intent creation and payment management
 */

const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');

/**
 * POST /api/payments/create-intent
 * Create a payment intent for customer checkout (Cash App Pay)
 * 
 * Body:
 * {
 *   merchantId: string,
 *   amount: number (in cents),
 *   currency: string ('usd'),
 *   description?: string,
 *   paymentMethod: 'cashapp' | 'card'
 * }
 */
router.post('/create-intent', paymentController.createPaymentIntent);

/**
 * POST /api/payments/create
 * Create a payment (platform collection flow - for cards only)
 * 
 * Body:
 * {
 *   merchantId: string,
 *   amount: number,
 *   currency: string,
 *   description?: string,
 *   paymentMethod: 'card'
 * }
 */
router.post('/create', paymentController.createPayment);

/**
 * GET /api/payments
 * Get all payments
 */
router.get('/', paymentController.getPayments);

/**
 * GET /api/payments/:id
 * Get payment by ID
 */
router.get('/:id', paymentController.getPaymentById);

module.exports = router;
