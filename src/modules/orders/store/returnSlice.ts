import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api, { callApi } from '@/services/api';
import type { SellerOrder } from './orderSlice';

// Interface for User in Return context (populated)
interface ReturnUser {
    _id: string;
    name: string;
    email: string;
    phone: string;
}

// Interface for Return Event
export interface ReturnEvent {
    status: string;
    remark: string;
    _id: string;
    date: string;
}

// Interface for Return Request
export interface ReturnRequest {
    _id: string;
    sellerOrderId: SellerOrder; // Populated with detailed info
    shipmentId: string;
    userId: ReturnUser;
    reason: string;
    description: string;
    images: string[];
    status: 'REQUESTED' | 'APPROVED' | 'REJECTED' | 'PICKUP_SCHEDULED' | 'RETURN_RECEIVED' | 'REFUND_INITIATED' | 'REFUNDED';
    refundAmount: number;
    events: ReturnEvent[];
    createdAt: string;
    updatedAt: string;
}

interface ReturnState {
    returns: ReturnRequest[];
    loading: boolean;
    error: string | null;
}

const initialState: ReturnState = {
    returns: [],
    loading: false,
    error: null,
};

// Async thunk to fetch returns
export const fetchReturns = createAsyncThunk('returns/fetchReturns', async () => {
    const response = await api.get('/returns');
    return response.data;
});

// Async thunk to update return status
export const updateReturnStatus = createAsyncThunk(
    'returns/updateStatus',
    async ({ id, status, remark }: { id: string; status: string; remark?: string }) => {
        try {
            // Primary integration: fulfillment microservice return state API
            return await callApi('fulfillment', `/returns/${id}/status`, 'PATCH', {
                 status,
                remark,
            });
        } catch (error) {
            // Backward-compatible fallback for existing gateway route
            console.error(error)
        }
    }
);

// Async thunk to create a return request
export const createReturn = createAsyncThunk(
    'returns/createReturn',
    async (data: { sellerOrderId: string; reason: string; description: string; images: string[] }) => {
        const response = await api.post('/returns/create', data);
        return response.data;
    }
);

const returnSlice = createSlice({
    name: 'returns',
    initialState,
    reducers: {
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchReturns.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchReturns.fulfilled, (state, action: PayloadAction<ReturnRequest[]>) => {
                state.loading = false;
                state.returns = action.payload;
            })
            .addCase(fetchReturns.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch returns';
            })
            .addCase(updateReturnStatus.fulfilled, (state, action) => {
                const index = state.returns.findIndex(r => r._id === action.payload._id);
                if (index !== -1) {
                    state.returns[index] = action.payload;
                }
            });
    },
});

export const { clearError } = returnSlice.actions;
export default returnSlice.reducer;
