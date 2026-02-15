import { callApi } from '@/services/api';
import type { User } from './types';

export const getUsers = async (): Promise<User[]> => {
    try {
        const response = await callApi('users', '/users', 'GET');
        // Handle array or object response structure
        return Array.isArray(response) ? response : response.users || [];
    } catch (error) {
        console.error("Failed to fetch users", error);
        throw error;
    }
};

export const getUser = async (id: string): Promise<User | undefined> => {
    try {
        return await callApi('users', `/users/${id}`, 'GET');
    } catch (error) {
        console.error(`Failed to fetch user ${id}`, error);
        throw error;
    }
};

export const deleteUser = async (id: string): Promise<void> => {
    try {
        await callApi('users', `/users/${id}`, 'DELETE');
    } catch (error) {
        console.error(`Failed to delete user ${id}`, error);
        throw error;
    }
};

export const updateUserStatus = async (id: string, isBlocked: boolean): Promise<void> => {
    try {
        await callApi('users', `/iam/users/${id}/block`, 'PUT', { isBlocked });
    } catch (error) {
        console.error(`Failed to update user status ${id}`, error);
        throw error;
    }
};

export const updateUserRole = async (id: string, role: string): Promise<void> => {
    try {
        await callApi('users', `/iam/users/${id}/role`, 'PUT', { role });
    } catch (error) {
        console.error(`Failed to update user role ${id}`, error);
        throw error;
    }
};
