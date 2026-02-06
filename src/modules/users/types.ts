export interface User {
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user' | 'moderator';
    status?: 'active' | 'inactive' | 'blocked'; // Keeping as optional for backward compatibility if needed
    isBlocked?: boolean;
    lastActive: string;
    joinDate: string;
    avatarUrl?: string;
}

export type UserFormData = Omit<User, 'id' | 'lastActive' | 'joinDate'>;
