import api from '../lib/api';

export interface Patient {
    id: number;
    firstName: string;
    lastName: string;
    mRN: string;
    dateOfBirth: string;
    gender: string;
    phone: string;
    email?: string;
    address?: string;
    nationality?: string;
    externalPartyId?: number;
    externalParty?: {
        id: number;
        name: string;
        discountRate: number;
    };
    createdAt: string;
    updatedAt: string;
}

const patientService = {
    getPatients: async (params?: { page?: number; limit?: number; search?: string }): Promise<{ patients: Patient[]; pagination: any }> => {
        const response = await api.get('/patients', { params });
        return response.data;
    },

    searchPatients: async (query: string): Promise<Patient[]> => {
        const response = await api.get('/patients/search', { params: { query } });
        return response.data;
    },

    createPatient: async (data: Partial<Patient>): Promise<Patient> => {
        const response = await api.post('/patients', data);
        return response.data;
    }
};

export default patientService;
