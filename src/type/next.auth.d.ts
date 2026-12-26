import 'next-auth';
import { DefaultSession } from 'next-auth';

declare module 'next-auth' {
    interface User {
        id: string;
        username: string;
        isEmailVerified: boolean;
        role: string;
        storeId: string | null;
    }

    interface Session {
        user: {
            id: string;
            username: string;
            isEmailVerified: boolean;
            role: string;
            storeId: string | null;
        } & DefaultSession['user'] 
    }
}

declare module 'next-auth/jwt' {
    interface JWT {
        id?: string;
        username?: string;
        isEmailVerified?: boolean;
        role?: string;
        storeId?: string | null;
    }
}