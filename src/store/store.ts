import { configureStore } from '@reduxjs/toolkit';
import categoryReducer from '../modules/catalog/store/categorySlice';
import productReducer from '../modules/catalog/store/productSlice';
import brandReducer from '../modules/catalog/store/brandSlice';
import inventoryReducer from '../modules/catalog/store/inventorySlice';
import orderReducer from '../modules/orders/store/orderSlice';
import returnReducer from '../modules/orders/store/returnSlice';

import authReducer from '../modules/auth/store/authSlice';
import ticketReducer from '../modules/support/store/ticketSlice';
import paymentReducer from '../modules/payments/store/paymentSlice';
import analyticsReducer from '../modules/analytics/store/analyticsSlice';
import iamReducer from '../modules/admin/store/iamSlice';

export const store = configureStore({
    reducer: {
        auth: authReducer,
        tickets: ticketReducer,
        categories: categoryReducer,
        products: productReducer,
        brands: brandReducer,
        inventory: inventoryReducer,
        orders: orderReducer,
        returns: returnReducer,
        payments: paymentReducer,
        analytics: analyticsReducer,
        iam: iamReducer,
    },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
