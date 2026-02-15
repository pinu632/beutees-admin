import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import * as iamService from "../services/iamService";

interface IamState {
    users: iamService.User[];
    total: number;
    totalPages: number;
    currentPage: number;
    loading: boolean;
    error: string | null;
    actionLoading: boolean; // For create/update/delete actions
}

const initialState: IamState = {
    users: [],
    total: 0,
    totalPages: 0,
    currentPage: 1,
    loading: false,
    error: null,
    actionLoading: false,
};

// Async Thunks
export const fetchUsers = createAsyncThunk(
    "iam/fetchUsers",
    async (params: { role?: string; page?: number; limit?: number; search?: string } = {}, { rejectWithValue }) => {
        try {
            return await iamService.getUsers(params);
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to fetch users");
        }
    }
);

export const createUser = createAsyncThunk(
    "iam/createUser",
    async (data: iamService.CreateUserParams, { rejectWithValue, dispatch }) => {
        try {
            const response = await iamService.createInternalUser(data);
            // @ts-ignore
            dispatch(fetchUsers()); // Refresh list
            return response;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to create user");
        }
    }
);

export const updateUserRole = createAsyncThunk(
    "iam/updateUserRole",
    async ({ userId, role }: { userId: string; role: string }, { rejectWithValue, dispatch }) => {
        try {
            const response = await iamService.updateUserRole(userId, role);
            // @ts-ignore
            dispatch(fetchUsers()); // Refresh list
            return response;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to update role");
        }
    }
);

export const toggleUserBlock = createAsyncThunk(
    "iam/toggleUserBlock",
    async ({ userId, isBlocked }: { userId: string; isBlocked: boolean }, { rejectWithValue, dispatch }) => {
        try {
            const response = await iamService.toggleUserBlock(userId, isBlocked);
            // @ts-ignore
            dispatch(fetchUsers()); // Refresh list
            return response;
        } catch (error: any) {
            return rejectWithValue(error.response?.data?.message || "Failed to toggle block status");
        }
    }
);

const iamSlice = createSlice({
    name: "iam",
    initialState,
    reducers: {},
    extraReducers: (builder) => {
        // Fetch Users
        builder.addCase(fetchUsers.pending, (state) => {
            state.loading = true;
            state.error = null;
        });
        builder.addCase(fetchUsers.fulfilled, (state, action) => {
            console.log(action.payload);
            state.loading = false;
            state.users = action.payload.data;
            state.total = action.payload.total;
            state.totalPages = action.payload.totalPages;
            state.currentPage = action.payload.currentPage;
        });
        builder.addCase(fetchUsers.rejected, (state, action) => {
            state.loading = false;
            state.error = action.payload as string;
        });

        // Create User
        builder.addCase(createUser.pending, (state) => {
            state.actionLoading = true;
        });
        builder.addCase(createUser.fulfilled, (state) => {
            state.actionLoading = false;
        });
        builder.addCase(createUser.rejected, (state) => {
            state.actionLoading = false;
        });

        // Update Role
        builder.addCase(updateUserRole.pending, (state) => {
            state.actionLoading = true;
        });
        builder.addCase(updateUserRole.fulfilled, (state) => {
            state.actionLoading = false;
        });
        builder.addCase(updateUserRole.rejected, (state) => {
            state.actionLoading = false;
        });

        // Toggle Block
        builder.addCase(toggleUserBlock.pending, (state) => {
            state.actionLoading = true;
        });
        builder.addCase(toggleUserBlock.fulfilled, (state) => {
            state.actionLoading = false;
        });
        builder.addCase(toggleUserBlock.rejected, (state) => {
            state.actionLoading = false;
        });
    },
});

export default iamSlice.reducer;
