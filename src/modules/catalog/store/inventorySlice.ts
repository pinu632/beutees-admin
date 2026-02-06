import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/services/api';

export interface InventoryItem {
    _id: string;
    productId: {
        _id: string;
        title: string;
        images: string[];
    };
    sellerId: {
        _id: string;
        storeName: string;
        address: {
            city: string;
            state: string;
        };
    };
    variantId: string | null;
    currentStock: number;
    reservedStock: number;
    warehouseLocation: string;
    createdAt: string;
    updatedAt: string;
}

interface InventoryState {
    items: InventoryItem[];
    loading: boolean;
    error: string | null;
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}

const initialState: InventoryState = {
    items: [],
    loading: false,
    error: null,
    pagination: {
        page: 1,
        limit: 10,
        total: 0,
    },
};

export const fetchInventory = createAsyncThunk(
    'inventory/fetchInventory',
    async (params: any = {}) => {
        const queryParams = new URLSearchParams();
        if (params.page) queryParams.append('page', params.page);
        if (params.limit) queryParams.append('limit', params.limit);

        const response = await api.get(`/inventory?${queryParams.toString()}`);
        return response.data;
    }
);

export const updateInventory = createAsyncThunk(
    'inventory/updateInventory',
    async ({ id, data }: { id: string; data: Partial<InventoryItem> }) => {
        const response = await api.put(`/inventory/${id}`, data);
        return response.data;
    }
);

const inventorySlice = createSlice({
    name: 'inventory',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // Fetch Inventory
        builder
            .addCase(fetchInventory.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchInventory.fulfilled, (state, action) => {
                state.loading = false;
                state.items = action.payload.data || action.payload;
                if (action.payload.pagination) {
                    state.pagination = action.payload.pagination;
                }
            })
            .addCase(fetchInventory.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch inventory';
            });

        // Update Inventory
        builder
            .addCase(updateInventory.fulfilled, (state, action) => {
                const index = state.items.findIndex((item) => item._id === action.payload._id);
                if (index !== -1) {
                    state.items[index] = action.payload;
                }
            });
    },
});

export default inventorySlice.reducer;
