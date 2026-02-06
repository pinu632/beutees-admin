import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/services/api';

export interface Brand {
    _id: string;
    name: string;
    logo?: string;
    description?: string;
}

interface BrandState {
    items: Brand[];
    loading: boolean;
    error: string | null;
}

const initialState: BrandState = {
    items: [],
    loading: false,
    error: null,
};

export const fetchBrands = createAsyncThunk('brands/fetchBrands', async () => {
    const response = await api.get('/brands');
    return response.data;
});

const brandSlice = createSlice({
    name: 'brands',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchBrands.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchBrands.fulfilled, (state, action) => {
                state.loading = false;
                state.items = Array.isArray(action.payload) ? action.payload : action.payload.data || [];
            })
            .addCase(fetchBrands.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch brands';
            });
    },
});

export default brandSlice.reducer;
