import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import api, { callApi } from '@/services/api';

export interface Address {
    fullName: string;
    phone: string;
    addressLine1: string;
    addressLine2?: string;
    city: string;
    state: string;
    country: string;
    pincode: string;
    type: string;
}

export interface Seller {
    _id: string;
    storeName: string;
    ownerName: string;
    email: string;
    phone: string;
    address: {
        city: string;
        state: string;
    };
}

export interface TrackingHistory {
    status: string;
    slug: string;
    location: string;
    remark: string;
    _id: string;
    timestamp: string;
}

export interface Shipment {
    _id: string;
    sellerOrderId: string;
    parentOrderId: string;
    sellerId: string;
    courierName: string;
    trackingNumber: string;
    shipmentStatus: string;
    trackingHistory: TrackingHistory[];
    createdAt: string;
    updatedAt: string;
}

export interface StatusHistory {
    status: string;
    date: string;
    _id: string;
}

export interface Payment {
    _id: string;
    orderId: string;
    userId: string;
    gateway: string;
    amount: number;
    currency: string;
    method: string;
    status: string;
    createdAt: string;
}

export interface SellerOrder {
    _id: string;
    parentOrderId: string | Order;
    userId: string;
    sellerId: Seller;
    productId: string | Product;
    shippingAddress: Address;
    titleSnapshot?: string;
    quantity: number;
    price: number;
    sellerAmount: number;
    platformCommission: number;
    status: 'PLACED' | 'CONFIRMED' | 'PARTIALLY_CONFIRMED' | 'PARTIALLY_SHIPPED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURN_REQUESTED' | 'RETURNED';
    statusHistory: StatusHistory[];
    shipmentId?: string | Shipment;
    payment?: Payment;
    createdAt: string;
    updatedAt: string;
}

export interface Product {
    _id: string;
    title: string;
    description: string;
    brandId: string;
    categoryId: string;
    images: string[];
    price: number;
    ratingAverage: number;
    ratingCount: number;
    isActive: boolean;
    sellerId: string;
}

export interface OrderItem {
    productId: Product;
    titleSnapshot: string;
    price: number;
    quantity: number;
    _id: string;
    status: 'PENDING' | 'CONFIRMED' | 'CANCELLED' | 'SHIPPED' | 'DELIVERED' | 'RETURNED';
}

export interface Order {
    _id: string;
    userId: string;
    shippingAddress: string | Address; // Can be ID or populated
    items: OrderItem[];
    sellerOrders: SellerOrder[]; // Populated array
    totalAmount: number;
    taxAmount: number;
    shippingFee: number;
    finalAmount: number;
    paymentMethod: string;
    paymentStatus: 'PENDING' | 'COMPLETED' | 'FAILED';
    overallStatus: 'PLACED' | 'PARTIALLY_CONFIRMED' | 'PARTIALLY_SHIPPED' | 'SHIPPED' | 'DELIVERED' | 'CANCELLED' | 'RETURN_REQUESTED' | 'RETURNED';
    expiresAt?: string;
    createdAt: string;
    updatedAt: string;
}

interface OrdersState {
    orders: Order[];
    sellerOrdersList: SellerOrder[];
    selectedOrder: SellerOrder | null;
    loading: boolean;
    error: string | null;
}

const initialState: OrdersState = {
    orders: [],
    sellerOrdersList: [],
    selectedOrder: null,
    loading: false,
    error: null,
};

export const fetchOrders = createAsyncThunk('orders/fetchOrders', async () => {
    const response = await api.get('/orders');
    return response.data;
});

export const fetchSellerOrders = createAsyncThunk(
    'orders/fetchSellerOrders',
    async (params: { status?: string; parentOrderId?: string; sellerId?: string } = {}) => {
        const response = await api.get('/orders/seller-orders', { params });
        return response.data;
    }
);

export const fetchSellerOrderDetails = createAsyncThunk(
    'orders/fetchSellerOrderDetails',
    async (sellerOrderId: string) => {
        const response = await api.get(`/orders/details?orderId=${sellerOrderId}`);
        return response.data;
    }
);

export const updateOrderStatus = createAsyncThunk(
    'orders/updateStatus',
    async ({ orderId, body }: { orderId: string; body: any }) => {
        const response = await api.put(`/orders/status/${orderId}`, body);
        return response.data;
    }
);

export const updateOrderItemStatus = createAsyncThunk(
    'orders/updateSellerOrderItemStatus',
    async ({ orderItemId, body }: { orderItemId: string; body: any }) => {
        const response = await callApi( 'orders',`orders/items/${orderItemId}/status`,'PATCH', body);
        return response;
    }
);

export const createShipment = createAsyncThunk(
    'orders/createShipment',
    async (body: { sellerOrderId: string; parentOrderId: string; sellerId: string; courierName: string }) => {
        const response = await callApi('fulfillment', '/shipments', 'POST', body);
        return response;
    }
);

const orderSlice = createSlice({
    name: 'orders',
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        builder
            .addCase(fetchOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchOrders.fulfilled, (state, action: PayloadAction<Order[]>) => {
                state.loading = false;
                state.orders = action.payload;
            })
            .addCase(fetchOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch orders';
            })
            .addCase(fetchSellerOrders.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSellerOrders.fulfilled, (state, action: PayloadAction<SellerOrder[]>) => {
                state.loading = false;
                state.sellerOrdersList = action.payload;
            })
            .addCase(fetchSellerOrders.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch seller orders';
            })
            .addCase(fetchSellerOrderDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchSellerOrderDetails.fulfilled, (state, action: PayloadAction<SellerOrder>) => {
                state.loading = false;
                state.selectedOrder = action.payload;
            })
            .addCase(fetchSellerOrderDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch order details';
            })
            .addCase(updateOrderItemStatus.fulfilled, (state, action) => {
                const index = state.orders.findIndex(o => o._id === action.payload._id);
                if (index !== -1) {
                    state.orders[index] = action.payload;
                }
            })
            .addCase(createShipment.fulfilled, (state, action) => {
                // We can either refetch or optimistically update. 
                // We know which sellerOrder was updated from action.meta.arg.sellerOrderId
                const sellerOrderId = action.meta.arg.sellerOrderId;

                // Update in sellerOrdersList if present
                const soListIndex = state.sellerOrdersList.findIndex(so => so._id === sellerOrderId);
                if (soListIndex !== -1) {
                    // Remove if we are in a filtered view (e.g. Ready to Ship -> Shipped)
                    // Or just update status. For now, let's update status.
                    state.sellerOrdersList[soListIndex].status = 'SHIPPED';
                }

                // Find the parent order that contains this sellerOrder
                state.orders.forEach(order => {
                    const soIndex = order.sellerOrders?.findIndex(so => so._id === sellerOrderId);
                    if (soIndex !== undefined && soIndex !== -1) {
                        order.sellerOrders[soIndex].status = 'SHIPPED';
                        // Optionally update statusHistory if we care about immediate UI reflection of history
                        order.sellerOrders[soIndex].statusHistory.push({
                            status: 'SHIPPED',
                            date: new Date().toISOString(),
                            _id: action.payload.shipment?._id || 'temp'
                        });
                    }
                });
            });
    },
});

export default orderSlice.reducer;
