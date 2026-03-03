import api from '@/lib/api';

export interface User {
    id: number;
    username: string;
    role: 'RECEPTIONIST' | 'ACCOUNTANT' | 'ADMINISTRATOR' | 'REVIEWER' | 'MANAGER';
    createdAt: string;
}

const userService = {
    getAllUsers: async () => {
        const response = await api.get('/users');
        return response.data;
    },

    createUser: async (data: any) => {
        const response = await api.post('/users', data);
        return response.data;
    },

    updateUser: async (id: number, data: any) => {
        const response = await api.put(`/users/${id}`, data);
        return response.data;
    },

    deleteUser: async (id: number) => {
        const response = await api.delete(`/users/${id}`);
        return response.data;
    }
};

export default userService;
