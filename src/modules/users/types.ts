export interface User {
    _id: string; // Added _id to match GraphQL
    id: string;
    name: string;
    email: string;
    role: 'admin' | 'user' | 'moderator' | 'customer' | 'seller' | 'manager' | 'support';
    status?: 'active' | 'inactive' | 'blocked';
    isBlocked?: boolean;
    isEmailVerified?: boolean;
    lastActive: string;
    joinDate: string;
    avatarUrl?: string;
}

export type UserFormData = Omit<User, 'id' | 'lastActive' | 'joinDate'>;
