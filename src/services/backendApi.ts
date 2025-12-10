/**
 * Backend API Service
 * Frontend service that calls backend APIs
 * All Stripe secret key operations are handled by backend
 */

import {
    Payment,
    Merchant,
    PaymentFormData,
    CustomerCheckoutData,
    ApiResponse,
} from '../types';
import { getEnvironmentConfig } from '../utils';

export class BackendApiService {
    private baseUrl: string;

    constructor() {
        const config = getEnvironmentConfig();
        this.baseUrl = config.API_BASE_URL || 'http://localhost:5000/api';

        // Debug: Log the API base URL being used
        // eslint-disable-next-line no-console
        console.log('🔗 Backend API Base URL:', this.baseUrl);
    }

    private async makeRequest<T>(
        endpoint: string,
        options: RequestInit = {}
    ): Promise<ApiResponse<T>> {
        try {
            const url = `${this.baseUrl}${endpoint}`;
            // eslint-disable-next-line no-console
            console.log('🌐 Making API request to:', url); // Debug log
            const response = await fetch(url, {
                ...options,
                headers: {
                    'Content-Type': 'application/json',
                    ...options.headers,
                },
            });

            const data = await response.json();

            if (!response.ok) {
                return {
                    data: {} as T,
                    message:
                        data.message ||
                        `HTTP ${response.status}: ${response.statusText}`,
                    success: false,
                };
            }

            return {
                data: data.data || data,
                message: data.message || 'Success',
                success: data.success !== false,
            };
        } catch (error) {
            return {
                data: {} as T,
                message:
                    error instanceof Error
                        ? error.message
                        : 'Failed to connect to backend API',
                success: false,
            };
        }
    }

    // ==================== Payment Methods ====================

    /**
     * Create Payment Intent for Customer Checkout (Cash App Pay)
     * Calls backend to create payment intent on merchant's connected account
     */
    async createCustomerCheckoutPaymentIntent(
        checkoutData: CustomerCheckoutData
    ): Promise<
        ApiResponse<{
            clientSecret: string;
            paymentIntentId: string;
            paymentId: string;
        }>
    > {
        return this.makeRequest<{
            clientSecret: string;
            paymentIntentId: string;
            paymentId: string;
        }>('/payments/create-intent', {
            method: 'POST',
            body: JSON.stringify(checkoutData),
        });
    }

    /**
     * Create Payment (Platform Collection - Cards Only)
     * Calls backend to create payment with platform collection flow
     */
    async createPayment(
        paymentData: PaymentFormData
    ): Promise<ApiResponse<Payment>> {
        return this.makeRequest<Payment>('/payments/create', {
            method: 'POST',
            body: JSON.stringify(paymentData),
        });
    }

    /**
     * Get All Payments
     */
    async getPayments(): Promise<ApiResponse<Payment[]>> {
        return this.makeRequest<Payment[]>('/payments');
    }

    /**
     * Get Payment by ID
     */
    async getPaymentById(id: string): Promise<ApiResponse<Payment | null>> {
        return this.makeRequest<Payment | null>(`/payments/${id}`);
    }

    // ==================== Merchant Methods ====================

    /**
     * Get All Merchants
     */
    async getMerchants(): Promise<ApiResponse<Merchant[]>> {
        return this.makeRequest<Merchant[]>('/merchants');
    }

    /**
     * Get Merchant by ID
     */
    async getMerchantById(id: string): Promise<ApiResponse<Merchant | null>> {
        return this.makeRequest<Merchant | null>(`/merchants/${id}`);
    }

    /**
     * Create Merchant (Connected Account)
     */
    async createMerchant(
        merchantData: Omit<Merchant, 'id' | 'createdAt'>
    ): Promise<ApiResponse<Merchant>> {
        return this.makeRequest<Merchant>('/merchants', {
            method: 'POST',
            body: JSON.stringify(merchantData),
        });
    }
}

// Export singleton instance
export const backendApiService = new BackendApiService();
