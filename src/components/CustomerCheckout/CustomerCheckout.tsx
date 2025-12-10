import React, { useState, useEffect } from 'react';
import {
    CardContent,
    Typography,
    Alert,
    Box,
    CircularProgress,
    Button,
} from '@mui/material';
import { Payment as PaymentIcon } from '@mui/icons-material';
import { getStripe } from '../../services/stripeService';
import { backendApiService } from '../../services/backendApi';
import { CustomerCheckoutData } from '../../types';
import { StyledContainer, StyledCard } from '../PaymentForm/PaymentForm.styles';
import type { Stripe } from '@stripe/stripe-js';

interface CustomerCheckoutProps {
    checkoutData: CustomerCheckoutData;
    merchantName: string;
    onSuccess: () => void;
    onCancel: () => void;
}

const CustomerCheckout: React.FC<CustomerCheckoutProps> = ({
    checkoutData,
    merchantName,
    onSuccess,
    onCancel,
}) => {
    const [clientSecret, setClientSecret] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const [stripe, setStripe] = useState<Stripe | null>(null);

    // Initialize Stripe
    useEffect(() => {
        const initStripe = async () => {
            const stripeInstance = await getStripe();
            setStripe(stripeInstance);
        };
        initStripe();
    }, []);

    // Create payment intent
    useEffect(() => {
        const createPaymentIntent = async () => {
            try {
                setLoading(true);
                setError(null);

                const response =
                    await backendApiService.createCustomerCheckoutPaymentIntent(
                        checkoutData
                    );

                if (response.success && response.data.clientSecret) {
                    setClientSecret(response.data.clientSecret);
                } else {
                    setError(
                        response.message || 'Failed to initialize payment'
                    );
                }
            } catch (err) {
                setError(
                    err instanceof Error
                        ? err.message
                        : 'Failed to create payment intent'
                );
            } finally {
                setLoading(false);
            }
        };

        createPaymentIntent();
    }, [checkoutData]);

    const handlePayWithCashApp = async () => {
        if (!stripe || !clientSecret) {
            setError('Stripe is not initialized');
            return;
        }

        setIsProcessing(true);
        setError(null);

        try {
            // Use confirmCashAppPayment - Stripe handles the Cash App UI
            // On mobile: Opens Cash App
            // On desktop: Shows QR code
            const result = await stripe.confirmCashAppPayment(clientSecret, {
                return_url: `${window.location.origin}/payment-success?merchant=${checkoutData.merchantId}&amount=${checkoutData.amount}`,
            });

            if (result.error) {
                setError(result.error.message || 'Payment failed');
                setIsProcessing(false);
            } else {
                // Payment succeeded or is processing
                // Note: In production, rely on webhooks for final confirmation
                // The return_url is a fallback for when users complete payment
                onSuccess();
            }
        } catch (err) {
            setError(
                err instanceof Error
                    ? err.message
                    : 'An unexpected error occurred'
            );
            setIsProcessing(false);
        }
    };

    const formatAmount = (amount: number) => {
        return (amount / 100).toFixed(2);
    };

    if (loading) {
        return (
            <StyledContainer>
                <StyledCard>
                    <CardContent>
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            minHeight="200px"
                        >
                            <CircularProgress />
                        </Box>
                    </CardContent>
                </StyledCard>
            </StyledContainer>
        );
    }

    if (error || !clientSecret) {
        return (
            <StyledContainer>
                <StyledCard>
                    <CardContent>
                        <Alert severity="error">
                            {error || 'Failed to load payment form'}
                        </Alert>
                        <Button
                            variant="outlined"
                            onClick={onCancel}
                            sx={{ mt: 2 }}
                        >
                            Go Back
                        </Button>
                    </CardContent>
                </StyledCard>
            </StyledContainer>
        );
    }

    return (
        <StyledContainer>
            <Typography variant="h4" gutterBottom>
                Customer Checkout
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
                Complete your payment to {merchantName} using Cash App Pay
            </Typography>

            <StyledCard>
                <CardContent>
                    <Box display="flex" flexDirection="column" gap={3}>
                        {error && (
                            <Alert
                                severity="error"
                                onClose={() => setError(null)}
                            >
                                {error}
                            </Alert>
                        )}

                        <Box>
                            <Typography variant="h6" gutterBottom>
                                Pay {merchantName}
                            </Typography>
                            <Typography
                                variant="h4"
                                color="primary"
                                gutterBottom
                            >
                                ${formatAmount(checkoutData.amount)} USD
                            </Typography>
                            {checkoutData.description && (
                                <Typography
                                    variant="body2"
                                    color="text.secondary"
                                >
                                    {checkoutData.description}
                                </Typography>
                            )}
                        </Box>

                        <Alert severity="info">
                            <Typography variant="body2">
                                <strong>How it works:</strong>
                                <br />
                                • Mobile: You'll be redirected to Cash App to
                                complete payment
                                <br />
                                • Desktop: You'll see a QR code to scan with
                                your Cash App mobile app
                                <br />• Stripe handles all Cash App interactions
                            </Typography>
                        </Alert>

                        <Box display="flex" gap={2}>
                            <Button
                                variant="outlined"
                                onClick={onCancel}
                                fullWidth
                                disabled={isProcessing || loading}
                            >
                                Cancel
                            </Button>
                            <Button
                                variant="contained"
                                color="primary"
                                size="large"
                                startIcon={<PaymentIcon />}
                                onClick={handlePayWithCashApp}
                                disabled={
                                    !stripe ||
                                    !clientSecret ||
                                    isProcessing ||
                                    loading
                                }
                                fullWidth
                            >
                                {isProcessing ? (
                                    <CircularProgress
                                        size={24}
                                        color="inherit"
                                    />
                                ) : (
                                    'Pay with Cash App'
                                )}
                            </Button>
                        </Box>

                        <Typography
                            variant="caption"
                            color="text.secondary"
                            align="center"
                        >
                            Powered by Stripe • Secure payment processing
                        </Typography>
                    </Box>
                </CardContent>
            </StyledCard>
        </StyledContainer>
    );
};

export default CustomerCheckout;
