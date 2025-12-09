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
import { Refresh, Business } from '@mui/icons-material';
import { TableColumn } from '../../types';
import { useAppSelector, useAppDispatch } from '../../store';
import { fetchMerchants, clearError } from '../../store/slices/merchantsSlice';
import {
    StyledContainer,
    StyledCard,
    StyledTableContainer,
} from './MerchantList.styles';

const MerchantList: React.FC = () => {
    const dispatch = useAppDispatch();
    const { merchants, loading, error } = useAppSelector(
        state => state.merchants
    );

    useEffect(() => {
        dispatch(fetchMerchants());
    }, [dispatch]);

    const handleRefresh = () => {
        dispatch(clearError());
        dispatch(fetchMerchants());
    };

    const handleErrorClose = () => {
        dispatch(clearError());
    };

    const columns: TableColumn[] = [
        { id: 'businessName', label: 'Business Name', minWidth: 170 },
        { id: 'name', label: 'Merchant Name', minWidth: 150 },
        { id: 'email', label: 'Email', minWidth: 200 },
        { id: 'stripeAccountId', label: 'Stripe Account ID', minWidth: 200 },
        { id: 'isActive', label: 'Status', minWidth: 100 },
        { id: 'createdAt', label: 'Created At', minWidth: 150 },
    ];

    return (
        <StyledContainer>
            <Typography variant="h4" gutterBottom>
                Merchants
            </Typography>
            <Typography variant="body1" color="text.secondary" gutterBottom>
                Manage merchants connected to your Stripe master account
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
                            <Business
                                sx={{ marginRight: 1, verticalAlign: 'middle' }}
                            />
                            Merchants ({merchants.length} total)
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
                            <Table stickyHeader aria-label="merchants table">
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
                                    {merchants.length === 0 ? (
                                        <TableRow>
                                            <TableCell
                                                colSpan={columns.length}
                                                align="center"
                                            >
                                                <Typography
                                                    variant="body2"
                                                    color="text.secondary"
                                                >
                                                    No merchants found
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ) : (
                                        merchants.map(merchant => (
                                            <TableRow hover key={merchant.id}>
                                                <TableCell>
                                                    {merchant.businessName}
                                                </TableCell>
                                                <TableCell>
                                                    {merchant.name}
                                                </TableCell>
                                                <TableCell>
                                                    {merchant.email}
                                                </TableCell>
                                                <TableCell>
                                                    {merchant.stripeAccountId ||
                                                        '-'}
                                                </TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={
                                                            merchant.isActive
                                                                ? 'Active'
                                                                : 'Inactive'
                                                        }
                                                        color={
                                                            merchant.isActive
                                                                ? 'success'
                                                                : 'default'
                                                        }
                                                        size="small"
                                                    />
                                                </TableCell>
                                                <TableCell>
                                                    {new Date(
                                                        merchant.createdAt
                                                    ).toLocaleDateString()}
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

export default MerchantList;
