import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { callApi } from '@/services/api';

interface User {
    id: string;
    name: string;
    email: string;
    role: string;
    avatar?: string;
    phone?: string;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isAuthenticated: boolean;
    loading: boolean;
    error: string | null;
}

const initialState: AuthState = {
    user: null,
    token: localStorage.getItem('token'),
    isAuthenticated: !!localStorage.getItem('token'),
    loading: false,
    error: null,
};

export const loginUser = createAsyncThunk(
    'auth/login',
    async (credentials: any, { rejectWithValue }) => {
        try {
            const response = await callApi('users', '/auth/login', 'POST', credentials);

            return response;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Login failed'
            );
        }
    }
);

export const checkAuth = createAsyncThunk(
    'auth/checkAuth',
    async (_, { rejectWithValue }) => {
        const token = localStorage.getItem('token');
        if (!token) {

            const refreshToken = localStorage.getItem('refreshToken');
            if (refreshToken) {
                try {
                    const response = await callApi('users', '/auth/refresh-token', 'POST', { refreshToken });
                    localStorage.setItem('token', response.accessToken);
                } catch (error) {
                    return rejectWithValue('Session expired');
                }
            } else {
                return rejectWithValue('No token found');
            }
        }
        try {
            const response = await callApi('users', '/auth/me', 'GET');
            return response;
        } catch (error: any) {
            return rejectWithValue(
                error.response?.data?.message || 'Session expired'
            );
        }
    }
);

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        logout: (state) => {
            state.user = null;
            state.token = null;
            state.isAuthenticated = false;
            state.error = null;
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
        },
        clearError: (state) => {
            state.error = null;
        },
    },
    extraReducers: (builder) => {
        // Login
        builder.addCase(loginUser.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(loginUser.fulfilled, (state, action) => {
            console.log(action.payload);
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload?.user;
            state.token = action.payload?.accessToken;
            localStorage.setItem('token', action.payload?.accessToken);
            if (action.payload?.refreshToken) {
                localStorage.setItem('refreshToken', action.payload?.refreshToken);
            }
        });
        builder.addCase(loginUser.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
            state.isAuthenticated = false;
        });

        // Check Auth
        builder.addCase(checkAuth.pending, (state) => {
            state.loading = true;
        });
        builder.addCase(checkAuth.fulfilled, (state, action) => {
            console.log(action.payload);
            state.loading = false;
            state.isAuthenticated = true;
            state.user = action.payload.user;
        });
        builder.addCase(checkAuth.rejected, (state) => {
            state.loading = false;
            state.isAuthenticated = false;
            state.user = null;
            state.token = null;
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
        });
    },
});

export const { logout, clearError } = authSlice.actions;
export default authSlice.reducer;
