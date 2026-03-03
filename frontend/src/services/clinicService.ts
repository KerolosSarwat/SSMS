import api from '../lib/api';

export interface Clinic {
    id: number;
    name: string;
    maxBookingsPerDay: number;
}

export interface PaginationInfo {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export interface ClinicsResponse {
    clinics: Clinic[];
    pagination: PaginationInfo;
}

const clinicService = {
    getAllClinics: async (params?: { page?: number; limit?: number; search?: string }): Promise<Clinic[] | ClinicsResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);

        const queryString = queryParams.toString();
        const url = queryString ? `/admin/clinics?${queryString}` : '/admin/clinics';

        const response = await api.get(url);
        return response.data;
    },

    createClinic: async (data: Partial<Clinic>): Promise<Clinic> => {
        const response = await api.post('/admin/clinics', data);
        return response.data;
    },

    updateClinic: async (id: number, data: Partial<Clinic>): Promise<Clinic> => {
        const response = await api.put(`/admin/clinics/${id}`, data);
        return response.data;
    },
};

export default clinicService;
