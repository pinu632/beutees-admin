import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as analyticsService from "../services/analyticsService";

interface AnalyticsState {
    overview: any;
    salesData: any[];
    topProducts: any[];
    customerInsights: any;
    orderHealth: any;
    loading: boolean;
    error: string | null;
}

const initialState: AnalyticsState = {
    overview: null,
    salesData: [],
    topProducts: [],
    customerInsights: null,
    orderHealth: null,
    loading: false,
    error: null,
};

export const fetchOverview = createAsyncThunk(
    "analytics/fetchOverview",
    async () => {
        return await analyticsService.fetchOverviewData();
    }
);

export const fetchSales = createAsyncThunk(
    "analytics/fetchSales",
    async ({ startDate, endDate }: { startDate?: string; endDate?: string }) => {
        return await analyticsService.fetchSalesAnalytics(startDate, endDate);
    }
);

export const fetchTopProducts = createAsyncThunk(
    "analytics/fetchTopProducts",
    async () => {
        return await analyticsService.fetchProductAnalytics();
    }
);

export const fetchCustomerInsights = createAsyncThunk(
    "analytics/fetchCustomerInsights",
    async ({ startDate, endDate }: { startDate?: string; endDate?: string }) => {
        return await analyticsService.fetchCustomerAnalytics(startDate, endDate);
    }
);

export const fetchOrderHealth = createAsyncThunk(
    "analytics/fetchOrderHealth",
    async () => {
        return await analyticsService.fetchOrderAnalytics();
    }
);

const analyticsSlice = createSlice({
    name: "analytics",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // Overview
        builder.addCase(fetchOverview.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(fetchOverview.fulfilled, (state, action) => {
            state.loading = false;
            state.overview = action.payload.data;
        });
        builder.addCase(fetchOverview.rejected, (state, action) => {
            state.loading = false;
            state.error = action.error.message || "Failed to fetch overview";
        });

        // Sales
        builder.addCase(fetchSales.fulfilled, (state, action) => {
            state.salesData = action.payload.data;
        });

        // Products
        builder.addCase(fetchTopProducts.fulfilled, (state, action) => {
            state.topProducts = action.payload.data;
        });

        // Customer Insights
        builder.addCase(fetchCustomerInsights.fulfilled, (state, action) => {
            state.customerInsights = action.payload.data;
        });

        // Order Health
        builder.addCase(fetchOrderHealth.fulfilled, (state, action) => {
            state.orderHealth = action.payload.data;
        });
    },
});

export default analyticsSlice.reducer;
