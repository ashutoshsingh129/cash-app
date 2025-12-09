import React, { useEffect } from 'react';
import {
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableRow,
    Paper,
    Chip,
    CircularProgress,
    Alert,
    Box,
    Button,
} from '@mui/material';
import { Refresh } from '@mui/icons-material';
import { TableColumn } from '../../types';
import { useAppSelector, useAppDispatch } from '../../store';
import { fetchPayments, clearError } from '../../store/slices/paymentsSlice';
import {
    StyledContainer,
    StyledCard,
    StyledTableContainer,
} from './PaymentList.styles';

const PaymentList: React.FC = () => {
    const dispatch = useAppDispatch();
    const { payments, loading, error } = useAppSelector(
        state => state.payments
    );

    useEffect(() => {
        dispatch(fetchPayments());
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(clearError());
        dispatch(fetchPayments());
    };

    const handleErrorClose = () => {
        dispatch(clearError());
    };

    const columns: TableColumn[] = [
        { id: 'merchantName', label: 'Merchant', minWidth: 170 },
        { id: 'amount', label: 'Amount', minWidth: 120 },
        { id: 'currency', label: 'Currency', minWidth: 100 },
        { id: 'status', label: 'Status', minWidth: 120 },
        { id: 'paymentMethod', label: 'Payment Method', minWidth: 150 },
        { id: 'description', label: 'Description', minWidth: 200 },
        { id: 'createdAt', label: 'Created At', minWidth: 150 },
    ];

    const getStatusColor = (status: string) => {
        switch (status.toLowerCase()) {
            case 'succeeded':
                return 'success';
            case 'pending':
                return 'warning';
            case 'failed':
                return 'error';
            case 'refunded':
                return 'info';
            default:
                return 'default';
        }
    };

    const formatAmount = (amount: number, currency: string) => {
        const symbol =
            currency === 'usd' ? '$' : currency === 'eur' ? '€' : '£';
        return `${symbol}${(amount / 100).toFixed(2)}`;
    };

    return (
        <StyledContainer>
            <Typography variant="h4" gutterBottom>
                Payment Transactions
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
                View all payment transactions collected from merchants
            </Typography>

            <StyledCard>
                <CardContent>
                    <Box
                        display="flex"
                        justifyContent="space-between"
                        alignItems="center"
                        marginBottom={2}
                    >
                        <Typography variant="h6">
                            Payments ({payments.length} transactions)
                        </Typography>
                        <Button
                            variant="outlined"
                            startIcon={<Refresh />}
                            onClick={handleRefresh}
                            disabled={loading}
                        >
                            Refresh
                        </Button>
                    </Box>

                    {error && (
                        <Alert
                            severity="error"
                            onClose={handleErrorClose}
                            sx={{ marginBottom: 2 }}
                        >
                            {error}
                        </Alert>
                    )}

                    {loading ? (
                        <Box
                            display="flex"
                            justifyContent="center"
                            alignItems="center"
                            minHeight={200}
                        >
                            <CircularProgress />
                        </Box>
                    ) : (
                        <StyledTableContainer component={Paper}>
                            <Table stickyHeader aria-label="payments table">
                                <TableHead>
                                    <TableRow>
                                        {columns.map(column => (
                                            <TableCell
                                                key={column.id}
                                                align={column.align}
                                                style={{
                                                    minWidth: column.minWidth,
                                                }}
                                            >
                                                {column.label}
                                            </TableCell>
                                        ))}
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {payments.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.length}
                                                align="center"
                                            >
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    No payments found
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        payments.map(payment => (
                                            <TableRow hover key={payment.id}>
                                                <TableCell>
                                                    {payment.merchantName}
                                                </TableCell>
                                                <TableCell>
                                                    {formatAmount(
                                                        payment.amount,
                                                        payment.currency
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {payment.currency.toUpperCase()}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={payment.status}
                                                        color={
                                                            getStatusColor(
                                                                payment.status
                                                            ) as any
                                                        }
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={
                                                            payment.paymentMethod
                                                        }
                                                        variant="outlined"
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {payment.description || '-'}
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(
                                                        payment.createdAt
                                                    ).toLocaleString()}
                                                </TableCell>
                                            </TableRow>
                                        ))
                                    )}
                                </TableBody>
                            </Table>
                        </StyledTableContainer>
                    )}
                </CardContent>
            </StyledCard>
        </StyledContainer>
    );
};

export default PaymentList;
