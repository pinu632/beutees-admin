import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { callApi } from '@/services/api';
import type { Brand } from './brandSlice';
import type { Category } from './categorySlice';

export interface Product {
    _id: string;
    title: string;
    description: string;
    brandId: string | Brand;
    categoryId: string | Category;
    price: number;
    images: string[];
    ratingAverage?: number;
    ratingCount?: number;
    isActive: boolean;
    tags?: string[];
    ingredients?: string[];
    skinType?: string[];
    createdAt?: string;
    updatedAt?: string;
}

export interface ProductFilters {
    category?: string[];
    brand?: string[];
    minPrice?: number;
    maxPrice?: number;
    sort?: string;
    search?: string;
}

interface ProductState {
    items: Product[];
    selectedProduct: Product | null;
    loading: boolean;
    error: string | null;
    filters: ProductFilters;
    pagination: {
        page: number;
        limit: number;
        total: number;
    };
}

const initialState: ProductState = {
    items: [],
    selectedProduct: null,
    loading: false,
    error: null,
    filters: {},
    pagination: {
        page: 1,
        limit: 10,
        total: 0,
    },
};

// Async Thunks
export const fetchProducts = createAsyncThunk(
    'products/fetchProducts',
    async (params: ProductFilters = {}) => {
        // Construct query string
        const queryParams = new URLSearchParams();

        if (params.category?.length) {
            params.category.forEach(id => queryParams.append('category', id));
        }

        if (params.brand?.length) {
            params.brand.forEach(id => queryParams.append('brand', id));
        }

        if (params.minPrice) queryParams.append('price[gte]', params.minPrice.toString());
        if (params.maxPrice) queryParams.append('price[lte]', params.maxPrice.toString());
        if (params.sort) queryParams.append('sort', params.sort);
        if (params.search) queryParams.append('search', params.search);

        const response = await api.get(`/products?${queryParams.toString()}`);
        return response.data;
    }
);

export const fetchProductById = createAsyncThunk(
    'products/fetchProductById',
    async (id: string) => {
        const response = await api.get(`/products/${id}`);
        return response.data;
    }
);

export const createProduct = createAsyncThunk(
    'products/createProduct',
    async (productData: Partial<Product>) => {
        const response = await callApi('products', '/products', 'POST', productData);
        return response;
    }
);

export const bulkCreateProducts = createAsyncThunk(
    'products/bulkCreateProducts',
    async (productsData: Partial<Product>[]) => {
        const response = await api.post('/products/bulk-create', productsData);
        return response.data;
    }
);

const productSlice = createSlice({
    name: 'products',
    initialState,
    reducers: {
        setFilters: (state, action) => {
            state.filters = { ...state.filters, ...action.payload };
        },
        clearFilters: (state) => {
            state.filters = {};
        },
    },
    extraReducers: (builder) => {
        // Fetch Products
        builder
            .addCase(fetchProducts.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProducts.fulfilled, (state, action) => {
                state.loading = false;
                state.items = Array.isArray(action.payload) ? action.payload : action.payload.data || [];
                // Handle pagination if API returns it
                if (action.payload.pagination) {
                    state.pagination = action.payload.pagination;
                }
            })
            .addCase(fetchProducts.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch products';
            });

        // Fetch Product By Id
        builder
            .addCase(fetchProductById.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchProductById.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedProduct = action.payload;
            })
            .addCase(fetchProductById.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch product';
            });

        // Create Product
        builder
            .addCase(createProduct.fulfilled, (state, action) => {
                state.items.push(action.payload);
            });

        // Bulk Create Products
        builder
            .addCase(bulkCreateProducts.fulfilled, (state, action) => {
                const newItems = Array.isArray(action.payload) ? action.payload : action.payload.data || [];
                state.items.push(...newItems);
            });
    },
});

export const { setFilters, clearFilters } = productSlice.actions;
export default productSlice.reducer;
