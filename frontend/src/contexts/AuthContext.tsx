import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../lib/api';

interface UserPermission {
    component: string;
    canView: boolean;
    canAdd: boolean;
    canEdit: boolean;
    canDelete: boolean;
}

interface User {
    id: number;
    username: string;
    role: string;
    permissions?: UserPermission[];
}

interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (username: string, password: string) => Promise<void>;
    signup: (username: string, password: string, role: string) => Promise<void>;
    logout: () => void;
    isLoading: boolean;
    hasPermission: (component: string, action: 'canView' | 'canAdd' | 'canEdit' | 'canDelete') => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};

interface AuthProviderProps {
    children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkAuth = async () => {
            const storedToken = localStorage.getItem('token');
            if (storedToken) {
                try {
                    // api interceptor reads from localStorage automatically
                    const response = await api.get('/auth/me');

                    // Update user with fresh data from server
                    setUser(response.data.user);
                    setToken(storedToken);

                    // Update user in local storage to keep it fresh
                    localStorage.setItem('user', JSON.stringify(response.data.user));
                } catch (error) {
                    console.error('Auth check failed:', error);
                    // If verifcation fails, clear everything
                    setUser(null);
                    setToken(null);
                    localStorage.removeItem('token');
                    localStorage.removeItem('user');
                }
            } else {
                setUser(null);
                setToken(null);
                // Also ensure local storage is clean
                localStorage.removeItem('token');
                localStorage.removeItem('user');
            }
            setIsLoading(false);
        };

        checkAuth();
    }, []);

    const login = async (username: string, password: string) => {
        try {
            const response = await api.post('/auth/login', { username, password });
            const data = response.data;
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        } catch (error: any) {
            const errorMsg = error.response?.data?.error || error.message || 'Login failed';
            throw new Error(errorMsg);
        }
    };

    const signup = async (username: string, password: string, role: string) => {
        try {
            const response = await api.post('/auth/signup', { username, password, role });
            const data = response.data;
            setToken(data.token);
            setUser(data.user);
            localStorage.setItem('token', data.token);
            localStorage.setItem('user', JSON.stringify(data.user));
        } catch (error: any) {
            const errorMsg = error.response?.data?.error || error.message || 'Signup failed';
            throw new Error(errorMsg);
        }
    };

    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        window.location.href = '/login';
    };

    const hasPermission = (component: string, action: 'canView' | 'canAdd' | 'canEdit' | 'canDelete'): boolean => {
        // Administrators always have full access
        if (user?.role === 'ADMINISTRATOR') return true;

        if (!user || !user.permissions) return false;

        const perm = user.permissions.find(p => p.component === component);
        if (!perm) return false;

        return perm[action] === true;
    };

    return (
        <AuthContext.Provider value={{ user, token, login, signup, logout, isLoading, hasPermission }}>
            {children}
        </AuthContext.Provider>
    );
};
