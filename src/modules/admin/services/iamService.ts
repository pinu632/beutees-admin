import api from "../../../services/api";

export interface CreateUserParams {
    name: string;
    email: string;
    password?: string;
    role: string;
    phone?: string;
}

export interface User {
    _id: string;
    name: string;
    email: string;
    role: string;
    phone?: string;
    isBlocked: boolean;
    createdAt: string;
}

export const getUsers = async (params: { role?: string; page?: number; limit?: number; search?: string }) => {
    const response = await api.get("/iam/users", { params });
    return response.data;
};

export const createInternalUser = async (data: CreateUserParams) => {
    const response = await api.post("/iam/create", data);
    return response.data;
};

export const updateUserRole = async (userId: string, role: string) => {
    const response = await api.put(`/iam/users/${userId}/role`, { role });
    return response.data;
};

export const toggleUserBlock = async (userId: string, isBlocked: boolean) => {
    const response = await api.put(`/iam/users/${userId}/block`, { isBlocked });
    return response.data;
};
