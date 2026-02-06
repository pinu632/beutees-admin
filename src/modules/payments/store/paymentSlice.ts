import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/services/api';
import type { PaymentLog } from '../components/PaymentDetailsSheet';

interface PaymentState {
    logs: PaymentLog[];
    loading: boolean;
    error: string | null;
    selectedPayment: PaymentLog | null;
}

const initialState: PaymentState = {
    logs: [],
    loading: false,
    error: null,
    selectedPayment: null,
};

export const fetchPaymentLogs = createAsyncThunk(
    'payments/fetchLogs',
    async () => {
        const response = await api.get('/payments/logs/list');
        return response.data;
    }
);

const paymentSlice = createSlice({
    name: 'payments',
    initialState,
    reducers: {
        setSelectedPayment: (state, action) => {
            state.selectedPayment = action.payload;
        },
        clearSelectedPayment: (state) => {
            state.selectedPayment = null;
        },
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchPaymentLogs.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchPaymentLogs.fulfilled, (state, action) => {
                state.loading = false;
                state.logs = action.payload;
            })
            .addCase(fetchPaymentLogs.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch payment logs';
            });
    },
});

export const { setSelectedPayment, clearSelectedPayment } = paymentSlice.actions;
export default paymentSlice.reducer;
