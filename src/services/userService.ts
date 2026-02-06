import api from "./api";
import { type User } from "../modules/users/types";

export const userService = {
    getAllUsers: async (params?: { page?: number; limit?: number; search?: string; role?: string }) => {
        const response = await api.get("/users", { params });
        // Handling potential different response structures (array or object with data property)
        // Adjust based on actual backend response if needed. Assuming standard { success: true, users: [] } or just []
        return response.data;
    },

    getUserById: async (id: string) => {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    updateUser: async (id: string, data: Partial<User>) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },

    // Add other methods if needed (delete, etc.)
};
