/**
 * Merchant Controller
 * Handles merchant/connected account operations
 * Fetches data directly from Stripe API (no database)
 */

require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Get All Merchants (Connected Accounts from Stripe)
 */
exports.getMerchants = async (req, res) => {
    try {
        // Fetch connected accounts directly from Stripe
        const accounts = await stripe.accounts.list({ limit: 100 });

        const formattedMerchants = accounts.data.map(account => ({
            id: account.id, // Use Stripe account ID as the ID
            name: account.business_profile?.name || account.email || 'Unknown',
            email: account.email || '',
            businessName: account.business_profile?.name || account.business_profile?.product_description || 'N/A',
            stripeAccountId: account.id,
            isActive: account.charges_enabled && account.payouts_enabled,
            createdAt: new Date(account.created * 1000).toISOString()
        }));

        res.json({
            success: true,
            data: formattedMerchants
        });

    } catch (error) {
        console.error('Error fetching merchants:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch merchants'
        });
    }
};

/**
 * Get Merchant by ID (Stripe Account ID)
 */
exports.getMerchantById = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch account directly from Stripe
        const account = await stripe.accounts.retrieve(id);

        res.json({
            success: true,
            data: {
                id: account.id,
                name: account.business_profile?.name || account.email || 'Unknown',
                email: account.email || '',
                businessName: account.business_profile?.name || account.business_profile?.product_description || 'N/A',
                stripeAccountId: account.id,
                isActive: account.charges_enabled && account.payouts_enabled,
                createdAt: new Date(account.created * 1000).toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching merchant:', error);
        if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
            return res.status(404).json({
                success: false,
                message: 'Merchant not found'
            });
        }
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch merchant'
        });
    }
};

/**
 * Create Merchant (Connected Account in Stripe)
 */
exports.createMerchant = async (req, res) => {
    try {
        const { name, email, businessName } = req.body;

        if (!name || !email || !businessName) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: name, email, businessName'
            });
        }

        // Create connected account in Stripe
        const account = await stripe.accounts.create({
            type: 'express',
            country: 'US',
            email: email,
            capabilities: {
                card_payments: { requested: true },
                transfers: { requested: true },
            },
            business_profile: {
                name: businessName,
            },
        });

        res.json({
            success: true,
            data: {
                id: account.id,
                name: account.business_profile?.name || account.email || name,
                email: account.email || email,
                businessName: account.business_profile?.name || businessName,
                stripeAccountId: account.id,
                isActive: account.charges_enabled && account.payouts_enabled,
                createdAt: new Date(account.created * 1000).toISOString()
            },
            message: 'Merchant created successfully'
        });

    } catch (error) {
        console.error('Error creating merchant:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create merchant'
        });
    }
};
