import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Payment, PaymentFormData, ApiResponse } from '../../types';
import { backendApiService } from '../../services/backendApi';

export const fetchPayments = createAsyncThunk(
    'payments/fetchPayments',
    async (_, { rejectWithValue }) => {
        try {
            const response: ApiResponse<Payment[]> =
                await backendApiService.getPayments();

            if (response.success) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to fetch payments'
            );
        }
    }
);

export const fetchPaymentById = createAsyncThunk(
    'payments/fetchPaymentById',
    async (id: string, { rejectWithValue }) => {
        try {
            const response: ApiResponse<Payment | null> =
                await backendApiService.getPaymentById(id);

            if (response.success && response.data) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to fetch payment'
            );
        }
    }
);

export const createPayment = createAsyncThunk(
    'payments/createPayment',
    async (paymentData: PaymentFormData, { rejectWithValue }) => {
        try {
            const response: ApiResponse<Payment> =
                await backendApiService.createPayment(paymentData);

            if (response.success) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to create payment'
            );
        }
    }
);

interface PaymentsState {
    payments: Payment[];
    selectedPayment: Payment | null;
    loading: boolean;
    error: string | null;
    lastFetch: string | null;
}

const initialState: PaymentsState = {
    payments: [],
    selectedPayment: null,
    loading: false,
    error: null,
    lastFetch: null,
};

const paymentsSlice = createSlice({
    name: 'payments',
    initialState,
    reducers: {
        clearError: state => {
            state.error = null;
        },
        clearSelectedPayment: state => {
            state.selectedPayment = null;
        },
        setSelectedPayment: (state, action: PayloadAction<Payment>) => {
            state.selectedPayment = action.payload;
        },
    },
    extraReducers: builder => {
        builder
            .addCase(fetchPayments.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPayments.fulfilled, (state, action) => {
                state.loading = false;
                state.payments = action.payload;
                state.lastFetch = new Date().toISOString();
                state.error = null;
            })
            .addCase(fetchPayments.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchPaymentById.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPaymentById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedPayment = action.payload;
                state.error = null;
            })
            .addCase(fetchPaymentById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(createPayment.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createPayment.fulfilled, (state, action) => {
                state.loading = false;
                state.payments.unshift(action.payload);
                state.error = null;
            })
            .addCase(createPayment.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearError, clearSelectedPayment, setSelectedPayment } =
    paymentsSlice.actions;
export default paymentsSlice.reducer;
