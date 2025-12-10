/**
 * Payment Controller
 * Handles payment intent creation and payment management
 * Fetches data directly from Stripe API (no database)
 */

require('dotenv').config();
const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);

/**
 * Create Payment Intent for Customer Checkout (Cash App Pay)
 * Creates payment intent directly on merchant's connected account
 */
exports.createPaymentIntent = async (req, res) => {
    try {
        const { merchantId, amount, currency, description, paymentMethod } = req.body;

        // Validation
        if (!merchantId || !amount || !currency) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields: merchantId, amount, currency'
            });
        }

        // Cash App Pay only supports USD
        if (paymentMethod === 'cashapp' && currency !== 'usd') {
            return res.status(400).json({
                success: false,
                message: 'Cash App Pay only supports USD currency'
            });
        }

        // merchantId is the Stripe account ID directly
        // Verify the account exists in Stripe
        let stripeAccountId = merchantId;
        try {
            const account = await stripe.accounts.retrieve(merchantId);
            stripeAccountId = account.id;
        } catch (error) {
            if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
                return res.status(404).json({
                    success: false,
                    message: 'Merchant account not found in Stripe'
                });
            }
            throw error;
        }

        // Create payment intent on connected account
        // For Cash App Pay: Customer → Merchant (direct payment)
        const paymentIntentData = {
            amount: parseInt(amount),
            currency: currency.toLowerCase(),
            payment_method_types: [paymentMethod === 'cashapp' ? 'cashapp' : 'card'],
        };

        if (description) {
            paymentIntentData.description = description;
        }

        // Create payment intent on the connected account
        // Using Stripe-Account header (not on_behalf_of)
        const paymentIntent = await stripe.paymentIntents.create(
            paymentIntentData,
            {
                stripeAccount: stripeAccountId
            }
        );

        res.json({
            success: true,
            data: {
                clientSecret: paymentIntent.client_secret,
                paymentIntentId: paymentIntent.id
            },
            message: 'Payment intent created successfully'
        });

    } catch (error) {
        console.error('Error creating payment intent:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create payment intent'
        });
    }
};

/**
 * Create Payment (Platform Collection Flow - Cards Only)
 * Creates payment intent with on_behalf_of for platform collection
 */
exports.createPayment = async (req, res) => {
    try {
        const { merchantId, amount, currency, description, paymentMethod } = req.body;

        // Validation
        if (!merchantId || !amount || !currency) {
            return res.status(400).json({
                success: false,
                message: 'Missing required fields'
            });
        }

        // Cash App Pay cannot be used for platform collection
        if (paymentMethod === 'cashapp') {
            return res.status(400).json({
                success: false,
                message: 'Cash App Pay is only available for customer checkout flow'
            });
        }

        // merchantId is the Stripe account ID directly
        // Verify the account exists in Stripe
        try {
            await stripe.accounts.retrieve(merchantId);
        } catch (error) {
            if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
                return res.status(404).json({
                    success: false,
                    message: 'Merchant account not found in Stripe'
                });
            }
            throw error;
        }

        const paymentIntentData = {
            amount: parseInt(amount),
            currency: currency.toLowerCase(),
            payment_method_types: ['card'],
        };

        if (description) {
            paymentIntentData.description = description;
        }

        // Platform collection: use on_behalf_of
        if (merchantId !== 'master') {
            paymentIntentData.on_behalf_of = merchantId;
            paymentIntentData.transfer_data = {
                destination: merchantId
            };
        }

        const paymentIntent = await stripe.paymentIntents.create(paymentIntentData);

        // Get merchant info for response
        let merchantName = 'Unknown';
        try {
            const account = await stripe.accounts.retrieve(merchantId);
            merchantName = account.business_profile?.name || account.email || 'Unknown';
        } catch (error) {
            // If we can't fetch merchant, continue with default name
        }

        res.json({
            success: true,
            data: {
                id: paymentIntent.id,
                stripePaymentIntentId: paymentIntent.id,
                merchantId: merchantId,
                merchantName: merchantName,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status,
                paymentMethod: paymentMethod || 'card',
                description: description || paymentIntent.description,
                createdAt: new Date(paymentIntent.created * 1000).toISOString(),
                updatedAt: new Date(paymentIntent.created * 1000).toISOString()
            },
            message: 'Payment created successfully'
        });

    } catch (error) {
        console.error('Error creating payment:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to create payment'
        });
    }
};

/**
 * Get All Payments (from Stripe Payment Intents)
 */
exports.getPayments = async (req, res) => {
    try {
        // Fetch payment intents directly from Stripe
        const paymentIntents = await stripe.paymentIntents.list({ limit: 100 });

        // Fetch merchant names for each payment
        const formattedPayments = await Promise.all(
            paymentIntents.data.map(async (pi) => {
                let merchantName = 'Unknown';
                const merchantId = pi.on_behalf_of || 'master';

                if (merchantId !== 'master') {
                    try {
                        const account = await stripe.accounts.retrieve(merchantId);
                        merchantName = account.business_profile?.name || account.email || 'Unknown';
                    } catch (error) {
                        // If merchant fetch fails, use default
                    }
                }

                return {
                    id: pi.id,
                    stripePaymentIntentId: pi.id,
                    merchantId: merchantId,
                    merchantName: merchantName,
                    amount: pi.amount,
                    currency: pi.currency,
                    status: pi.status === 'succeeded' ? 'succeeded' : 
                            pi.status === 'processing' ? 'pending' : 
                            pi.status === 'requires_action' ? 'requires_action' : 
                            pi.status === 'canceled' ? 'canceled' : 'failed',
                    paymentMethod: pi.payment_method_types?.[0] || 'card',
                    description: pi.description || '',
                    createdAt: new Date(pi.created * 1000).toISOString(),
                    updatedAt: new Date(pi.created * 1000).toISOString()
                };
            })
        );

        res.json({
            success: true,
            data: formattedPayments
        });

    } catch (error) {
        console.error('Error fetching payments:', error);
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch payments'
        });
    }
};

/**
 * Get Payment by ID (Stripe Payment Intent ID)
 */
exports.getPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        // Fetch payment intent directly from Stripe
        const paymentIntent = await stripe.paymentIntents.retrieve(id);

        // Get merchant name
        let merchantName = 'Unknown';
        const merchantId = paymentIntent.on_behalf_of || 'master';

        if (merchantId !== 'master') {
            try {
                const account = await stripe.accounts.retrieve(merchantId);
                merchantName = account.business_profile?.name || account.email || 'Unknown';
            } catch (error) {
                // If merchant fetch fails, use default
            }
        }

        res.json({
            success: true,
            data: {
                id: paymentIntent.id,
                stripePaymentIntentId: paymentIntent.id,
                merchantId: merchantId,
                merchantName: merchantName,
                amount: paymentIntent.amount,
                currency: paymentIntent.currency,
                status: paymentIntent.status === 'succeeded' ? 'succeeded' : 
                        paymentIntent.status === 'processing' ? 'pending' : 
                        paymentIntent.status === 'requires_action' ? 'requires_action' : 
                        paymentIntent.status === 'canceled' ? 'canceled' : 'failed',
                paymentMethod: paymentIntent.payment_method_types?.[0] || 'card',
                description: paymentIntent.description || '',
                createdAt: new Date(paymentIntent.created * 1000).toISOString(),
                updatedAt: new Date(paymentIntent.created * 1000).toISOString()
            }
        });

    } catch (error) {
        console.error('Error fetching payment:', error);
        if (error.type === 'StripeInvalidRequestError' && error.code === 'resource_missing') {
            return res.status(404).json({
                success: false,
                message: 'Payment not found'
            });
        }
        res.status(500).json({
            success: false,
            message: error.message || 'Failed to fetch payment'
        });
    }
};
