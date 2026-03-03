import api from '../lib/api';

export interface ExternalParty {
    id: number;
    name: string;
    discountRate: number;
    createdAt?: string;
    updatedAt?: string;
}

export const getExternalParties = async () => {
    const response = await api.get('/external-parties');
    return response.data;
};

export const createExternalParty = async (data: { name: string; discountRate: number }) => {
    const response = await api.post('/external-parties', data);
    return response.data;
};

export const updateExternalParty = async (id: number, data: { name: string; discountRate: number }) => {
    const response = await api.put(`/external-parties/${id}`, data);
    return response.data;
};

export const deleteExternalParty = async (id: number) => {
    const response = await api.delete(`/external-parties/${id}`);
    return response.data;
};
