/**
 * Merchant Routes
 * Handles merchant/connected account operations
 */

const express = require('express');
const router = express.Router();
const merchantController = require('../controllers/merchantController');

/**
 * GET /api/merchants
 * Get all merchants
 */
router.get('/', merchantController.getMerchants);

/**
 * GET /api/merchants/:id
 * Get merchant by ID
 */
router.get('/:id', merchantController.getMerchantById);

/**
 * POST /api/merchants
 * Create a new merchant (connected account)
 */
router.post('/', merchantController.createMerchant);

module.exports = router;
