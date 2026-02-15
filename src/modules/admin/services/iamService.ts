import { callApi } from "../../../services/api";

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
    const response = await callApi("users", "/iam/users", "GET", { params });
    return response;
};

export const createInternalUser = async (data: CreateUserParams) => {
    const response = await callApi("users", "/iam/create", "POST", data);
    return response;
};

export const updateUserRole = async (userId: string, role: string) => {
    const response = await callApi("users", `/iam/users/${userId}/role`, "PUT", { role });
    return response;
};

export const toggleUserBlock = async (userId: string, isBlocked: boolean) => {
    const response = await callApi("users", `/iam/users/${userId}/block`, "PUT", { isBlocked });
    return response;
};
