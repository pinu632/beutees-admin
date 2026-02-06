import type { User } from './types';

// Mock Data
const users: User[] = Array.from({ length: 50 }, (_, i) => ({
    id: (i + 1).toString(),
    name: `User ${i + 1}`,
    email: `user${i + 1}@example.com`,
    role: i % 3 === 0 ? 'admin' : i % 3 === 1 ? 'moderator' : 'user',
    status: i % 5 === 0 ? 'blocked' : i % 5 === 1 ? 'inactive' : 'active',
    lastActive: new Date(Date.now() - Math.random() * 1000000000).toISOString(),
    joinDate: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
}));

export const getUsers = async (): Promise<User[]> => {
    // Simulate network latency
    await new Promise(resolve => setTimeout(resolve, 800));
    return [...users];
};

export const getUser = async (id: string): Promise<User | undefined> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    return users.find(u => u.id === id);
};

export const deleteUser = async (id: string): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 500));
    const index = users.findIndex(u => u.id === id);
    if (index !== -1) {
        users.splice(index, 1);
    }
};

export const updateUserStatus = async (id: string, status: User['status']): Promise<void> => {
    await new Promise(resolve => setTimeout(resolve, 300));
    const user = users.find(u => u.id === id);
    if (user) {
        user.status = status;
    }
};
