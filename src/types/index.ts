export interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    createdAt: string;
}

export interface TableColumn {
    id: string;
    label: string;
    minWidth?: number;
    align?: 'right' | 'left' | 'center';
    format?: (value: any) => string;
}

export interface ApiResponse<T> {
    data: T;
    message: string;
    success: boolean;
}

export interface EnvironmentConfig {
    API_BASE_URL: string;
    ENVIRONMENT: string;
    APP_NAME: string;
    VERSION: string;
}

export interface Merchant {
    id: string;
    name: string;
    email: string;
    businessName: string;
    stripeAccountId?: string;
    isActive: boolean;
    createdAt: string;
}

export interface Payment {
    id: string;
    merchantId: string;
    merchantName: string;
    amount: number;
    currency: string;
    status: 'pending' | 'succeeded' | 'failed' | 'refunded';
    paymentMethod: string;
    description?: string;
    stripePaymentIntentId?: string;
    createdAt: string;
    updatedAt: string;
}

export interface PaymentFormData {
    merchantId: string;
    amount: number;
    currency: string;
    description?: string;
    paymentMethod: 'card' | 'cashapp';
}

export interface CustomerCheckoutData {
    merchantId: string;
    amount: number;
    currency: string;
    description?: string;
    paymentMethod: 'card' | 'cashapp';
}

export interface StripeConfig {
    publishableKey: string;
}
