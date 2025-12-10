import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { Merchant, ApiResponse } from '../../types';
import { backendApiService } from '../../services/backendApi';

export const fetchMerchants = createAsyncThunk(
    'merchants/fetchMerchants',
    async (_, { rejectWithValue }) => {
        try {
            const response: ApiResponse<Merchant[]> =
                await backendApiService.getMerchants();

            if (response.success) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to fetch merchants'
            );
        }
    }
);

export const fetchMerchantById = createAsyncThunk(
    'merchants/fetchMerchantById',
    async (id: string, { rejectWithValue }) => {
        try {
            const response: ApiResponse<Merchant | null> =
                await backendApiService.getMerchantById(id);

            if (response.success && response.data) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to fetch merchant'
            );
        }
    }
);

export const createMerchant = createAsyncThunk(
    'merchants/createMerchant',
    async (
        merchantData: Omit<Merchant, 'id' | 'createdAt'>,
        { rejectWithValue }
    ) => {
        try {
            const response: ApiResponse<Merchant> =
                await backendApiService.createMerchant(merchantData);

            if (response.success) {
                return response.data;
            } else {
                return rejectWithValue(response.message);
            }
        } catch (error) {
            return rejectWithValue(
                error instanceof Error
                    ? error.message
                    : 'Failed to create merchant'
            );
        }
    }
);

interface MerchantsState {
    merchants: Merchant[];
    selectedMerchant: Merchant | null;
    loading: boolean;
    error: string | null;
    lastFetch: string | null;
}

const initialState: MerchantsState = {
    merchants: [],
    selectedMerchant: null,
    loading: false,
    error: null,
    lastFetch: null,
};

const merchantsSlice = createSlice({
    name: 'merchants',
    initialState,
    reducers: {
        clearError: state => {
            state.error = null;
        },
        clearSelectedMerchant: state => {
            state.selectedMerchant = null;
        },
        setSelectedMerchant: (state, action: PayloadAction<Merchant>) => {
            state.selectedMerchant = action.payload;
        },
    },
    extraReducers: builder => {
        builder
            .addCase(fetchMerchants.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMerchants.fulfilled, (state, action) => {
                state.loading = false;
                state.merchants = action.payload;
                state.lastFetch = new Date().toISOString();
                state.error = null;
            })
            .addCase(fetchMerchants.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(fetchMerchantById.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchMerchantById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedMerchant = action.payload;
                state.error = null;
            })
            .addCase(fetchMerchantById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            })
            .addCase(createMerchant.pending, state => {
                state.loading = true;
                state.error = null;
            })
            .addCase(createMerchant.fulfilled, (state, action) => {
                state.loading = false;
                state.merchants.push(action.payload);
                state.error = null;
            })
            .addCase(createMerchant.rejected, (state, action) => {
                state.loading = false;
                state.error = action.payload as string;
            });
    },
});

export const { clearError, clearSelectedMerchant, setSelectedMerchant } =
    merchantsSlice.actions;
export default merchantsSlice.reducer;
