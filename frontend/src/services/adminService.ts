import api from '../lib/api';

export interface Clinic {
    id: number;
    name: string;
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

export interface DoctorsResponse {
    doctors: Doctor[];
    pagination: PaginationInfo;
}

export interface ServicesResponse {
    services: Service[];
    pagination: PaginationInfo;
}

export interface Doctor {
    id: number;
    name: string;
    clinicId: number;
    specialization?: string;
    clinic?: Clinic;
}

export interface Service {
    id: number;
    name: string;
    type?: 'SERVICE' | 'SUPPLY';
    price: number;
    durationMins: number;
    clinicIds: number[];
    clinics?: Clinic[];
}

export interface RevenueSettings {
    id: number;
    doctorId: number;
    serviceId: number;
    revenueType: 'FIXED' | 'PERCENTAGE';
    amount: number;
    doctor?: { name: string };
    service?: { name: string; price: number };
}

export interface Schedule {
    id: number;
    doctorId: number;
    dayOfWeek: number; // 0=Sunday, 6=Saturday
    startTime: string; // ISO DateTime from backend
    endTime: string;   // ISO DateTime from backend
}

export interface ScheduleInput {
    doctorId: number;
    dayOfWeek: number;
    startTime: string; // HH:MM format
    endTime: string;   // HH:MM format
}

export interface SystemSettings {
    id: number;
    paperSize: string;
    headerImageUrl?: string | null;
    printLanguage: string;
    systemName?: string | null;
    hospitalLogo?: string;
}

export interface SystemSettingsInput {
    paperSize?: string;
    headerImageUrl?: string | null;
    printLanguage?: string;
    systemName?: string | null;
    hospitalLogo?: string;
}

const adminService = {
    // --- Helpers ---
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

    // --- Doctors ---
    getAllDoctors: async (params?: { page?: number; limit?: number; search?: string }): Promise<Doctor[] | DoctorsResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);

        const queryString = queryParams.toString();
        const url = queryString ? `/admin/doctors?${queryString}` : '/admin/doctors';

        const response = await api.get(url);
        return response.data;
    },

    createDoctor: async (data: Partial<Doctor>): Promise<Doctor> => {
        const response = await api.post('/admin/doctors', data);
        return response.data;
    },

    updateDoctor: async (id: number, data: Partial<Doctor>): Promise<Doctor> => {
        const response = await api.put(`/admin/doctors/${id}`, data);
        return response.data;
    },

    // --- Services ---
    getAllServices: async (params?: { page?: number; limit?: number; search?: string }): Promise<Service[] | ServicesResponse> => {
        const queryParams = new URLSearchParams();
        if (params?.page) queryParams.append('page', params.page.toString());
        if (params?.limit) queryParams.append('limit', params.limit.toString());
        if (params?.search) queryParams.append('search', params.search);

        const queryString = queryParams.toString();
        const url = queryString ? `/admin/services?${queryString}` : '/admin/services';

        const response = await api.get(url);
        return response.data;
    },

    // --- Schedules ---
    getDoctorSchedules: async (doctorId: number): Promise<Schedule[]> => {
        const response = await api.get(`/schedules/doctor/${doctorId}`);
        return response.data;
    },

    createSchedule: async (data: ScheduleInput): Promise<Schedule> => {
        const response = await api.post('/schedules', data);
        return response.data;
    },

    updateSchedule: async (id: number, data: ScheduleInput): Promise<Schedule> => {
        const response = await api.put(`/schedules/${id}`, data);
        return response.data;
    },

    deleteSchedule: async (id: number): Promise<void> => {
        await api.delete(`/schedules/${id}`);
    },

    // --- Settings ---
    getSettings: async (): Promise<SystemSettings> => {
        const response = await api.get('/settings');
        return response.data;
    },

    updateSettings: async (data: SystemSettingsInput): Promise<SystemSettings> => {
        const response = await api.put('/settings', data);
        return response.data;
    },

    uploadHeaderImage: async (file: File): Promise<{ url: string }> => {
        const formData = new FormData();
        formData.append('image', file);

        const response = await api.post('/settings/upload', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    deleteHeaderImage: async (): Promise<SystemSettings> => {
        const response = await api.delete('/settings/header-image');
        return response.data;
    },

    // --- Services ---
    createService: async (data: Partial<Service>): Promise<Service> => {
        const response = await api.post('/admin/services', data);
        return response.data;
    },

    updateService: async (id: number, data: Partial<Service>): Promise<Service> => {
        const response = await api.put(`/admin/services/${id}`, data);
        return response.data;
    },

    // --- Revenue ---
    getRevenueSettings: async (doctorId?: number): Promise<RevenueSettings[]> => {
        const params = doctorId ? `?doctorId=${doctorId}` : '';
        const response = await api.get(`/admin/revenue${params}`);
        return response.data;
    },

    assignRevenue: async (data: Partial<RevenueSettings>): Promise<RevenueSettings> => {
        const response = await api.post('/admin/revenue', data);
        return response.data;
    },

    assignBulkRevenue: async (data: { clinicId: number; serviceId: number; revenueType: 'FIXED' | 'PERCENTAGE'; amount: number }): Promise<{ message: string; count: number; doctors: string[] }> => {
        const response = await api.post('/admin/revenue/bulk', data);
        return response.data;
    },
};

export default adminService;
