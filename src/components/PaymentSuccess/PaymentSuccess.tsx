import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    CardContent,
    Typography,
    Alert,
    Box,
    Button,
    CircularProgress,
} from '@mui/material';
import { CheckCircle, Error as ErrorIcon } from '@mui/icons-material';
import { StyledContainer, StyledCard } from '../PaymentForm/PaymentForm.styles';

const PaymentSuccess: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const [status, setStatus] = useState<'loading' | 'success' | 'error'>(
        'loading'
    );
    const [error, setError] = useState<string | null>(null);
    const [paymentIntentId, setPaymentIntentId] = useState<string | null>(null);

    useEffect(() => {
        const checkPaymentStatus = async () => {
            // Get payment_intent_client_secret from URL if present
            const clientSecret = searchParams.get(
                'payment_intent_client_secret'
            );
            const paymentIntentId = searchParams.get('payment_intent');

            if (paymentIntentId) {
                setPaymentIntentId(paymentIntentId);
            }

            if (clientSecret) {
                // Extract payment intent ID from client secret
                const piId = clientSecret
                    .split('_secret_')[0]
                    .replace('pi_', '');
                setPaymentIntentId(`pi_${piId}`);
            }

            // In production, you should verify the payment status via your backend
            // or by fetching the payment intent from Stripe
            // For now, we'll assume success if we have a return URL
            if (clientSecret || paymentIntentId) {
                setStatus('success');
            } else {
                setStatus('error');
                setError('Payment information not found');
            }
        };

        checkPaymentStatus();
    }, [searchParams]);

    const formatAmount = (amount: string | null) => {
        if (!amount) return 'N/A';
        const cents = parseInt(amount, 10);
        return (cents / 100).toFixed(2);
    };

    const amount = searchParams.get('amount');

    return (
        <StyledContainer>
            <StyledCard>
                <CardContent>
                    <Box
                        display="flex"
                        flexDirection="column"
                        alignItems="center"
                        gap={3}
                        py={4}
                    >
                        {status === 'loading' && (
                            <>
                                <CircularProgress size={60} />
                                <Typography variant="h6">
                                    Verifying payment...
                                </Typography>
                            </>
                        )}

                        {status === 'success' && (
                            <>
                                <CheckCircle
                                    sx={{ fontSize: 80, color: 'success.main' }}
                                />
                                <Typography variant="h4" gutterBottom>
                                    Payment Successful!
                                </Typography>
                                <Typography
                                    variant="body1"
                                    color="text.secondary"
                                >
                                    Your payment has been processed
                                    successfully.
                                </Typography>
                                {amount && (
                                    <Typography variant="h6" color="primary">
                                        Amount: ${formatAmount(amount)} USD
                                    </Typography>
                                )}
                                {paymentIntentId && (
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                    >
                                        Payment ID: {paymentIntentId}
                                    </Typography>
                                )}
                                <Alert
                                    severity="info"
                                    sx={{ mt: 2, maxWidth: 600 }}
                                >
                                    <Typography variant="body2">
                                        <strong>Note:</strong> In production,
                                        payment status should be verified via
                                        webhooks for reliability. This page is a
                                        fallback for when users complete payment
                                        and return to your app.
                                    </Typography>
                                </Alert>
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/payments')}
                                    sx={{ mt: 2 }}
                                >
                                    View Payments
                                </Button>
                            </>
                        )}

                        {status === 'error' && (
                            <>
                                <ErrorIcon
                                    sx={{ fontSize: 80, color: 'error.main' }}
                                />
                                <Typography variant="h4" gutterBottom>
                                    Payment Verification Failed
                                </Typography>
                                {error && (
                                    <Alert
                                        severity="error"
                                        sx={{ maxWidth: 600 }}
                                    >
                                        {error}
                                    </Alert>
                                )}
                                <Button
                                    variant="contained"
                                    onClick={() => navigate('/collect-payment')}
                                    sx={{ mt: 2 }}
                                >
                                    Try Again
                                </Button>
                            </>
                        )}
                    </Box>
                </CardContent>
            </StyledCard>
        </StyledContainer>
    );
};

export default PaymentSuccess;
