import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/services/api';

export interface Category {
    _id: string;
    name: string;
    image: string;
    description: string;
}

interface CategoryState {
    items: Category[];
    loading: boolean;
    error: string | null;
}

const initialState: CategoryState = {
    items: [],
    loading: false,
    error: null,
};

// Async Thunks
export const fetchCategories = createAsyncThunk('categories/fetchCategories', async () => {
    const response = await api.get('/categories/');
    return response.data; // Assuming API returns the array or { data: [...] }
});

export const createCategory = createAsyncThunk('categories/createCategory', async (categoryData: Partial<Category>) => {
    const response = await api.post('/category', categoryData);
    return response.data;
});

export const bulkCreateCategories = createAsyncThunk('categories/bulkCreate', async (categoriesData: Partial<Category>[]) => {
    const response = await api.post('/categories/bulk-create', categoriesData);
    return response.data;
});

const categorySlice = createSlice({
    name: 'categories',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // Fetch Categories
        builder
            .addCase(fetchCategories.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchCategories.fulfilled, (state, action) => {
                state.loading = false;
                // Adjust based on actual API response structure (e.g., action.payload.data)
                state.items = Array.isArray(action.payload) ? action.payload : action.payload.data || [];
            })
            .addCase(fetchCategories.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch categories';
            });

        // Create Category
        builder
            .addCase(createCategory.fulfilled, (state, action) => {
                state.items.push(action.payload);
            });

        // Bulk Create Categories
        builder
            .addCase(bulkCreateCategories.fulfilled, (state, action) => {
                // Assuming API returns the created items array
                const newItems = Array.isArray(action.payload) ? action.payload : action.payload.data || [];
                state.items.push(...newItems);
            });
    },
});

export default categorySlice.reducer;
