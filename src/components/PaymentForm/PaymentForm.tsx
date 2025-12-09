import React, { useState, useEffect } from 'react';
import {
    CardContent,
    TextField,
    Button,
    MenuItem,
    Typography,
    Alert,
    Box,
    CircularProgress,
    FormControl,
    InputLabel,
    Select,
} from '@mui/material';
import { Payment as PaymentIcon } from '@mui/icons-material';
import { useAppSelector, useAppDispatch } from '../../store';
import { createPayment, clearError } from '../../store/slices/paymentsSlice';
import { fetchMerchants } from '../../store/slices/merchantsSlice';
import { PaymentFormData } from '../../types';
import { StyledContainer, StyledCard } from './PaymentForm.styles';

const PaymentForm: React.FC = () => {
    const dispatch = useAppDispatch();
    const { merchants, loading: merchantsLoading } = useAppSelector(
        state => state.merchants
    );
    const { loading: paymentLoading, error } = useAppSelector(
        state => state.payments
    );

    const [formData, setFormData] = useState<PaymentFormData>({
        merchantId: '',
        amount: 0,
        currency: 'usd',
        description: '',
        paymentMethod: 'card',
    });

    const [success, setSuccess] = useState(false);

    useEffect(() => {
        dispatch(fetchMerchants());
    }, [dispatch]);

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
    ) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: name === 'amount' ? parseFloat(value) || 0 : value,
        }));
    };

    const handleSelectChange = (e: any) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value,
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSuccess(false);

        if (!formData.merchantId || formData.amount <= 0) {
            return;
        }

        try {
            await dispatch(createPayment(formData)).unwrap();
            setSuccess(true);
            setFormData({
                merchantId: '',
                amount: 0,
                currency: 'usd',
                description: '',
                paymentMethod: 'card',
            });
            setTimeout(() => setSuccess(false), 5000);
        } catch (err) {
            // Payment failed - error is already handled by Redux
        }
    };

    const formatAmount = (amount: number) => {
        return (amount / 100).toFixed(2);
    };

    const activeMerchants = merchants.filter(m => m.isActive);

    return (
        <StyledContainer>
            <Typography variant="h4" gutterBottom>
                Collect Payment
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
                Collect payments from merchants into your Stripe master account
            </Typography>

            <StyledCard>
                <CardContent>
                    <form onSubmit={handleSubmit}>
                        <Box display="flex" flexDirection="column" gap={3}>
                            {error && (
                                <Alert
                                    severity="error"
                                    onClose={() => dispatch(clearError())}
                                >
                                    {error}
                                </Alert>
                            )}

                            {success && (
                                <Alert severity="success">
                                    Payment collected successfully!
                                </Alert>
                            )}

                            <FormControl fullWidth required>
                                <InputLabel>Merchant</InputLabel>
                                <Select
                                    name="merchantId"
                                    value={formData.merchantId}
                                    onChange={handleSelectChange}
                                    label="Merchant"
                                    disabled={merchantsLoading}
                                >
                                    {activeMerchants.map(merchant => (
                                        <MenuItem
                                            key={merchant.id}
                                            value={merchant.id}
                                        >
                                            {merchant.businessName} (
                                            {merchant.name})
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>

                            <TextField
                                name="amount"
                                label="Amount (in cents)"
                                type="number"
                                value={formData.amount}
                                onChange={handleChange}
                                required
                                fullWidth
                                helperText={`$${formatAmount(formData.amount)} USD`}
                                inputProps={{ min: 0, step: 1 }}
                            />

                            <FormControl fullWidth required>
                                <InputLabel>Currency</InputLabel>
                                <Select
                                    name="currency"
                                    value={formData.currency}
                                    onChange={handleSelectChange}
                                    label="Currency"
                                >
                                    <MenuItem value="usd">USD</MenuItem>
                                    <MenuItem value="eur">EUR</MenuItem>
                                    <MenuItem value="gbp">GBP</MenuItem>
                                </Select>
                            </FormControl>

                            <FormControl fullWidth required>
                                <InputLabel>Payment Method</InputLabel>
                                <Select
                                    name="paymentMethod"
                                    value={formData.paymentMethod}
                                    onChange={handleSelectChange}
                                    label="Payment Method"
                                >
                                    <MenuItem value="card">Card</MenuItem>
                                    <MenuItem value="cashapp">
                                        Cash App
                                    </MenuItem>
                                </Select>
                            </FormControl>

                            <TextField
                                name="description"
                                label="Description (Optional)"
                                value={formData.description}
                                onChange={handleChange}
                                fullWidth
                                multiline
                                rows={3}
                            />

                            <Button
                                type="submit"
                                variant="contained"
                                color="primary"
                                size="large"
                                startIcon={<PaymentIcon />}
                                disabled={
                                    paymentLoading ||
                                    merchantsLoading ||
                                    !formData.merchantId ||
                                    formData.amount <= 0
                                }
                                fullWidth
                            >
                                {paymentLoading ? (
                                    <CircularProgress
                                        size={24}
                                        color="inherit"
                                    />
                                ) : (
                                    'Collect Payment'
                                )}
                            </Button>
                        </Box>
                    </form>
                </CardContent>
            </StyledCard>
        </StyledContainer>
    );
};

export default PaymentForm;
