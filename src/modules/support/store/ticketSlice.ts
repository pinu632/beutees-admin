import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api, { callApi } from '@/services/api';

export interface Message {
    _id: string;
    senderId: string;
    senderRole: 'USER' | 'SELLER' | 'ADMIN' | 'SUPPORT';
    message: string;
    attachments: string[];
    timestamp: string;
}

export interface Ticket {
    _id: string;
    ticketId: string;
    userId: {
        _id: string;
        fullName: string;
        email: string;
    };
    sellerOrderId: {
        _id: string;
        status: string;
        productId: {
            _id: string;
            title: string;
            images: string[];
            brandId: {
                name: string;
            }
        };
        variantId?: {
            sku: string;
        };
    };
    sellerId: {
        _id: string;
        storeName: string;
    };
    type: 'GRIEVANCE' | 'SUPPORT' | 'GENERAL';
    subject: string;
    description: string;
    status: 'OPEN' | 'ASSIGNED' | 'PENDING_USER' | 'PENDING_SELLER' | 'ESCALATED' | 'RESOLVED' | 'CLOSED';
    priority: 'LOW' | 'MEDIUM' | 'HIGH';
    images: string[];
    messages: Message[];
    createdAt: string;
    updatedAt: string;
}

interface TicketState {
    tickets: Ticket[];
    selectedTicket: Ticket | null;
    loading: boolean;
    error: string | null;
}

const initialState: TicketState = {
    tickets: [],
    selectedTicket: null,
    loading: false,
    error: null,
};

export const fetchTickets = createAsyncThunk(
    'tickets/fetchTickets',
    async (params: { status?: string; type?: string; sellerId?: string } = {}) => {
        const response = await api.get('/tickets', { params });
        return response.data;
    }
);

export const fetchTicketDetails = createAsyncThunk(
    'tickets/fetchTicketDetails',
    async (id: string) => {
        const response = await api.get(`/tickets/${id}`);
        return response.data;
    }
);

export const updateTicketStatus = createAsyncThunk(
    'tickets/updateStatus',
    async ({ id, status }: { id: string; status: string }) => {
        return await callApi('support', `/support/tickets/${id}/status`, 'PATCH', { status });
    }
);

export const addTicketMessage = createAsyncThunk(
    'tickets/addMessage',
    async (
        {
            ticketId,
            message,
            attachments,
            isInternal,
        }: {
            ticketId: string;
            message: string;
            attachments?: string[];
            isInternal?: boolean;
        },
        { getState }
    ) => {
        const state: any = getState();
        const senderId = state?.auth?.user?.id || state?.auth?.user?._id || null;

        return await callApi('support', '/support/messages', 'POST', {
            ticketId,
            senderType: 'AGENT',
            senderId,
            message,
            attachments: attachments || [],
            isInternal: !!isInternal,
        });
    }
);

const ticketSlice = createSlice({
    name: 'tickets',
    initialState,
    reducers: {
        clearSelectedTicket: (state) => {
            state.selectedTicket = null;
        }
    },
    extraReducers: (builder) => {
        builder
            .addCase(fetchTickets.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTickets.fulfilled, (state, action) => {
                state.loading = false;
                state.tickets = action.payload;
            })
            .addCase(fetchTickets.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch tickets';
            })
            .addCase(fetchTicketDetails.pending, (state) => {
                state.loading = true;
                state.error = null;
            })
            .addCase(fetchTicketDetails.fulfilled, (state, action) => {
                state.loading = false;
                state.selectedTicket = action.payload;
            })
            .addCase(fetchTicketDetails.rejected, (state, action) => {
                state.loading = false;
                state.error = action.error.message || 'Failed to fetch ticket details';
            })
            .addCase(updateTicketStatus.fulfilled, (state, action) => {
                // Update in list
                const index = state.tickets.findIndex(t => t._id === action.payload._id);
                if (index !== -1) {
                    state.tickets[index] = action.payload;
                }
                // Update selected ticket if it matches
                if (state.selectedTicket && state.selectedTicket._id === action.payload._id) {
                    state.selectedTicket = action.payload;
                }
            })
            .addCase(addTicketMessage.fulfilled, (state, action) => {
                // Update in list
                const index = state.tickets.findIndex(t => t._id === action.payload._id);
                if (index !== -1) {
                    state.tickets[index] = action.payload;
                }
                // Update selected ticket if it matches
                if (state.selectedTicket && state.selectedTicket._id === action.payload._id) {
                    state.selectedTicket = action.payload;
                }
            });
    },
});

export const { clearSelectedTicket } = ticketSlice.actions;
export default ticketSlice.reducer;
