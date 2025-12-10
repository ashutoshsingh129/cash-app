/**
 * Stripe Frontend Service
 *
 * This service only handles frontend Stripe.js operations (publishable key).
 * All backend operations (secret key) are handled by BackendApiService.
 */

import { loadStripe, Stripe } from '@stripe/stripe-js';
import { getEnvironmentConfig } from '../utils';

let stripePromise: Promise<Stripe | null> | null = null;

/**
 * Get Stripe instance for frontend operations
 * Uses publishable key only - safe for frontend
 */
export const getStripe = (): Promise<Stripe | null> => {
    const config = getEnvironmentConfig();
    const publishableKey = config.STRIPE_PUBLISHABLE_KEY;

    if (!publishableKey) {
        return Promise.resolve(null);
    }

    if (!stripePromise) {
        stripePromise = loadStripe(publishableKey);
    }
    return stripePromise;
};

export class StripeService {
    private stripeSecretKey: string;
    private stripePublishableKey: string;
    private stripeApiUrl = 'https://api.stripe.com/v1';

    constructor() {
        const config = getEnvironmentConfig();
        this.stripeSecretKey = config.STRIPE_SECRET_KEY;
        this.stripePublishableKey = config.STRIPE_PUBLISHABLE_KEY;
    }

    private async makeStripeApiCall<T>(
        endpoint: string,
        method: string = 'GET',
        body?: any,
        stripeAccountId?: string
    ): Promise<ApiResponse<T>> {
        try {
            if (!this.stripeSecretKey) {
                return {
                    data: {} as T,
                    message:
                        'Stripe secret key is required. Please set REACT_APP_STRIPE_SECRET_KEY in your .env file.',
                    success: false,
                };
            }

            const headers: HeadersInit = {
                Authorization: `Bearer ${this.stripeSecretKey}`,
                'Content-Type': 'application/x-www-form-urlencoded',
            };

            // Add Stripe-Account header for connected account operations
            if (stripeAccountId) {
                headers['Stripe-Account'] = stripeAccountId;
            }

            let requestBody: string | undefined;
            if (body && method !== 'GET') {
                // Helper function to properly format form data for Stripe API
                // Stripe expects arrays as key[]=value and nested objects as parent[child]=value
                const formatFormData = (obj: any, prefix = ''): string[] => {
                    const pairs: string[] = [];

                    for (const [key, value] of Object.entries(obj)) {
                        if (value === null || value === undefined) {
                            continue;
                        }

                        const formKey = prefix ? `${prefix}[${key}]` : key;

                        if (Array.isArray(value)) {
                            // Arrays should be sent as key[]=value for Stripe
                            value.forEach(item => {
                                if (item !== null && item !== undefined) {
                                    pairs.push(
                                        `${encodeURIComponent(formKey + '[]')}=${encodeURIComponent(String(item))}`
                                    );
                                }
                            });
                        } else if (
                            typeof value === 'object' &&
                            value.constructor === Object
                        ) {
                            // Nested objects should be sent with bracket notation
                            pairs.push(...formatFormData(value, formKey));
                        } else {
                            pairs.push(
                                `${encodeURIComponent(formKey)}=${encodeURIComponent(String(value))}`
                            );
                        }
                    }

                    return pairs;
                };

                const pairs = formatFormData(body);
                requestBody = pairs.join('&');
            }

            const response = await fetch(`${this.stripeApiUrl}${endpoint}`, {
                method,
                headers,
                body: requestBody,
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    data: {} as T,
                    message:
                        data.error?.message ||
                        `Stripe API Error: ${response.statusText}`,
                    success: false,
                };
            }

            return {
                data: data as T,
                message: 'Success',
                success: true,
            };
        } catch (error) {
            return {
                data: {} as T,
                message:
                    error instanceof Error
                        ? error.message
                        : 'An unexpected error occurred',
                success: false,
            };
        }
    }

    async getMerchants(): Promise<ApiResponse<Merchant[]>> {
        try {
            const response = await this.makeStripeApiCall<{
                data: any[];
                has_more: boolean;
            }>('/accounts', 'GET');

            if (!response.success) {
                return response as ApiResponse<Merchant[]>;
            }

            const merchants: Merchant[] = response.data.data.map(
                (account: any) => ({
                    id: account.id,
                    name:
                        account.business_profile?.name ||
                        account.email ||
                        'Unknown',
                    email: account.email || '',
                    businessName:
                        account.business_profile?.name ||
                        account.business_profile?.product_description ||
                        'N/A',
                    stripeAccountId: account.id,
                    isActive:
                        account.charges_enabled && account.payouts_enabled,
                    createdAt: new Date(account.created * 1000).toISOString(),
                })
            );

            return {
                data: merchants,
                message: 'Merchants fetched successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: [],
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to fetch merchants',
                success: false,
            };
        }
    }

    async getMerchantById(id: string): Promise<ApiResponse<Merchant | null>> {
        try {
            const response = await this.makeStripeApiCall<any>(
                `/accounts/${id}`,
                'GET'
            );

            if (!response.success) {
                return {
                    data: null,
                    message: response.message,
                    success: false,
                };
            }

            const account = response.data;
            const merchant: Merchant = {
                id: account.id,
                name:
                    account.business_profile?.name ||
                    account.email ||
                    'Unknown',
                email: account.email || '',
                businessName:
                    account.business_profile?.name ||
                    account.business_profile?.product_description ||
                    'N/A',
                stripeAccountId: account.id,
                isActive: account.charges_enabled && account.payouts_enabled,
                createdAt: new Date(account.created * 1000).toISOString(),
            };

            return {
                data: merchant,
                message: 'Merchant fetched successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: null,
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to fetch merchant',
                success: false,
            };
        }
    }

    async createMerchant(
        merchantData: Omit<Merchant, 'id' | 'createdAt'>
    ): Promise<ApiResponse<Merchant>> {
        try {
            const accountData: any = {
                type: 'express',
                country: 'US',
                email: merchantData.email,
                capabilities: {
                    card_payments: { requested: true },
                    transfers: { requested: true },
                },
            };

            if (merchantData.businessName) {
                accountData.business_profile = {
                    product_description: merchantData.businessName,
                };
            }

            const response = await this.makeStripeApiCall<any>(
                '/accounts',
                'POST',
                accountData
            );

            if (!response.success) {
                return {
                    data: {} as Merchant,
                    message: response.message,
                    success: false,
                };
            }

            const account = response.data;
            const merchant: Merchant = {
                id: account.id,
                name: merchantData.name,
                email: account.email || merchantData.email,
                businessName: merchantData.businessName,
                stripeAccountId: account.id,
                isActive: false,
                createdAt: new Date(account.created * 1000).toISOString(),
            };

            return {
                data: merchant,
                message: 'Merchant created successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: {} as Merchant,
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to create merchant',
                success: false,
            };
        }
    }

    async getPayments(): Promise<ApiResponse<Payment[]>> {
        try {
            const response = await this.makeStripeApiCall<{
                data: any[];
                has_more: boolean;
            }>('/payment_intents', 'GET');

            if (!response.success) {
                return response as ApiResponse<Payment[]>;
            }

            const payments: Payment[] = response.data.data.map((pi: any) => ({
                id: pi.id,
                merchantId: pi.on_behalf_of || 'master',
                merchantName: 'Merchant',
                amount: pi.amount,
                currency: pi.currency,
                status:
                    pi.status === 'succeeded'
                        ? 'succeeded'
                        : pi.status === 'processing'
                          ? 'pending'
                          : 'failed',
                paymentMethod: pi.payment_method_types?.[0] || 'card',
                description: pi.description || '',
                stripePaymentIntentId: pi.id,
                createdAt: new Date(pi.created * 1000).toISOString(),
                updatedAt: new Date(
                    pi.updated || pi.created * 1000
                ).toISOString(),
            }));

            return {
                data: payments,
                message: 'Payments fetched successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: [],
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to fetch payments',
                success: false,
            };
        }
    }

    async getPaymentById(id: string): Promise<ApiResponse<Payment | null>> {
        try {
            const response = await this.makeStripeApiCall<any>(
                `/payment_intents/${id}`,
                'GET'
            );

            if (!response.success) {
                return {
                    data: null,
                    message: response.message,
                    success: false,
                };
            }

            const pi = response.data;
            const payment: Payment = {
                id: pi.id,
                merchantId: pi.on_behalf_of || 'master',
                merchantName: 'Merchant',
                amount: pi.amount,
                currency: pi.currency,
                status:
                    pi.status === 'succeeded'
                        ? 'succeeded'
                        : pi.status === 'processing'
                          ? 'pending'
                          : 'failed',
                paymentMethod: pi.payment_method_types?.[0] || 'card',
                description: pi.description || '',
                stripePaymentIntentId: pi.id,
                createdAt: new Date(pi.created * 1000).toISOString(),
                updatedAt: new Date(
                    pi.updated || pi.created * 1000
                ).toISOString(),
            };

            return {
                data: payment,
                message: 'Payment fetched successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: null,
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to fetch payment',
                success: false,
            };
        }
    }

    async createPayment(
        paymentData: PaymentFormData
    ): Promise<ApiResponse<Payment>> {
        try {
            // Cash App Pay cannot be used for platform collection
            // It only works for customer-to-merchant payments
            if (paymentData.paymentMethod === 'cashapp') {
                return {
                    data: {} as Payment,
                    message:
                        'Cash App Pay is only available for customer checkout. Please use the customer checkout flow.',
                    success: false,
                };
            }

            const paymentIntentData: any = {
                amount: paymentData.amount,
                currency: paymentData.currency,
                payment_method_types: ['card'],
            };

            if (paymentData.description) {
                paymentIntentData.description = paymentData.description;
            }

            if (paymentData.merchantId && paymentData.merchantId !== 'master') {
                paymentIntentData.on_behalf_of = paymentData.merchantId;
                paymentIntentData.transfer_data = {
                    destination: paymentData.merchantId,
                };
            }

            const response = await this.makeStripeApiCall<any>(
                '/payment_intents',
                'POST',
                paymentIntentData
            );

            if (!response.success) {
                return {
                    data: {} as Payment,
                    message: response.message,
                    success: false,
                };
            }

            const pi = response.data;
            const payment: Payment = {
                id: pi.id,
                merchantId: paymentData.merchantId,
                merchantName: 'Merchant',
                amount: pi.amount,
                currency: pi.currency,
                status:
                    pi.status === 'succeeded'
                        ? 'succeeded'
                        : pi.status === 'processing'
                          ? 'pending'
                          : 'failed',
                paymentMethod: paymentData.paymentMethod,
                description: pi.description || paymentData.description || '',
                stripePaymentIntentId: pi.id,
                createdAt: new Date(pi.created * 1000).toISOString(),
                updatedAt: new Date(pi.created * 1000).toISOString(),
            };

            return {
                data: payment,
                message: 'Payment created successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: {} as Payment,
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to create payment',
                success: false,
            };
        }
    }

    async createPaymentIntent(
        paymentData: PaymentFormData
    ): Promise<ApiResponse<{ clientSecret: string; paymentIntentId: string }>> {
        try {
            // Cash App Pay only supports USD
            if (
                paymentData.paymentMethod === 'cashapp' &&
                paymentData.currency !== 'usd'
            ) {
                return {
                    data: { clientSecret: '', paymentIntentId: '' },
                    message: 'Cash App Pay only supports USD currency',
                    success: false,
                };
            }

            const paymentIntentData: any = {
                amount: paymentData.amount,
                currency: paymentData.currency,
                payment_method_types: [
                    paymentData.paymentMethod === 'cashapp'
                        ? 'cashapp'
                        : 'card',
                ],
            };

            if (paymentData.description) {
                paymentIntentData.description = paymentData.description;
            }

            if (paymentData.merchantId && paymentData.merchantId !== 'master') {
                paymentIntentData.on_behalf_of = paymentData.merchantId;
                paymentIntentData.transfer_data = {
                    destination: paymentData.merchantId,
                };
            }

            const response = await this.makeStripeApiCall<any>(
                '/payment_intents',
                'POST',
                paymentIntentData
            );

            if (!response.success) {
                return {
                    data: { clientSecret: '', paymentIntentId: '' },
                    message: response.message,
                    success: false,
                };
            }

            const pi = response.data;
            return {
                data: {
                    clientSecret: pi.client_secret,
                    paymentIntentId: pi.id,
                },
                message: 'Payment intent created successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: { clientSecret: '', paymentIntentId: '' },
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to create payment intent',
                success: false,
            };
        }
    }

    /**
     * Create a customer checkout payment intent for Cash App Pay
     * This creates a payment intent directly on the merchant's connected account
     * (Customer → Merchant flow, not Platform → Merchant)
     */
    async createCustomerCheckoutPaymentIntent(
        checkoutData: CustomerCheckoutData
    ): Promise<ApiResponse<{ clientSecret: string; paymentIntentId: string }>> {
        try {
            // Cash App Pay only supports USD
            if (
                checkoutData.paymentMethod === 'cashapp' &&
                checkoutData.currency !== 'usd'
            ) {
                return {
                    data: { clientSecret: '', paymentIntentId: '' },
                    message: 'Cash App Pay only supports USD currency',
                    success: false,
                };
            }

            // Get merchant to find their Stripe account ID
            const merchantResponse = await this.getMerchantById(
                checkoutData.merchantId
            );
            if (!merchantResponse.success || !merchantResponse.data) {
                return {
                    data: { clientSecret: '', paymentIntentId: '' },
                    message:
                        merchantResponse.message ||
                        'Merchant not found or invalid',
                    success: false,
                };
            }

            const merchant = merchantResponse.data;
            const stripeAccountId =
                merchant.stripeAccountId || checkoutData.merchantId;

            // For Cash App Pay, create payment intent directly on connected account
            // WITHOUT on_behalf_of or transfer_data (customer pays merchant directly)
            const paymentIntentData: any = {
                amount: checkoutData.amount,
                currency: checkoutData.currency,
                payment_method_types: [
                    checkoutData.paymentMethod === 'cashapp'
                        ? 'cashapp'
                        : 'card',
                ],
            };

            if (checkoutData.description) {
                paymentIntentData.description = checkoutData.description;
            }

            // Create payment intent on the connected account
            // This is the key difference: we use Stripe-Account header
            // instead of on_behalf_of, so payment goes directly to merchant
            const response = await this.makeStripeApiCall<any>(
                '/payment_intents',
                'POST',
                paymentIntentData,
                stripeAccountId
            );

            if (!response.success) {
                return {
                    data: { clientSecret: '', paymentIntentId: '' },
                    message: response.message,
                    success: false,
                };
            }

            const pi = response.data;
            return {
                data: {
                    clientSecret: pi.client_secret,
                    paymentIntentId: pi.id,
                },
                message: 'Payment intent created successfully',
                success: true,
            };
        } catch (error) {
            return {
                data: { clientSecret: '', paymentIntentId: '' },
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to create payment intent',
                success: false,
            };
        }
    }
}

export const stripeService = new StripeService();
