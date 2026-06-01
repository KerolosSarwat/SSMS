import api from '../lib/api';

export interface SurgeryRole {
    id: number;
    name: string;
    defaultShare: number;
    isDefault: boolean;
    isActive: boolean;
}

export const hmsService = {
    // Beds
    getBeds: async () => {
        const res = await api.get('/hms/beds');
        return res.data;
    },
    updateBedStatus: async (id: number, status: string) => {
        const res = await api.patch(`/hms/beds/${id}/status`, { status });
        return res.data;
    },
    createBed: async (data: { ward: string; roomNumber: string; bedLabel: string; notes?: string }) => {
        const res = await api.post('/hms/beds', data);
        return res.data;
    },
    getRooms: async () => {
        const res = await api.get('/hms/rooms');
        return res.data; // [{ ward, roomNumber, availableBedId, totalBeds, availableBeds }]
    },
    createHmsRoom: async (data: { ward: string; roomNumber: string; capacity: number }) => {
        const res = await api.post('/hms/rooms', data);
        return res.data;
    },
    updateHmsRoom: async (ward: string, roomNumber: string, data: { capacity?: number; newWard?: string; newRoomNumber?: string }) => {
        const res = await api.put(`/hms/rooms/${encodeURIComponent(ward)}/${encodeURIComponent(roomNumber)}`, data);
        return res.data;
    },
    deleteHmsRoom: async (ward: string, roomNumber: string) => {
        const res = await api.delete(`/hms/rooms/${encodeURIComponent(ward)}/${encodeURIComponent(roomNumber)}`);
        return res.data;
    },

    // Surgeries
    getSurgeryPackages: async () => {
        const res = await api.get('/hms/surgery-packages');
        return res.data;
    },
    createSurgeryPackage: async (data: any) => {
        const res = await api.post('/hms/surgery-packages', data);
        return res.data;
    },
    updateSurgeryPackage: async (id: number, data: any) => {
        const res = await api.put(`/hms/surgery-packages/${id}`, data);
        return res.data;
    },
    deleteSurgeryPackage: async (id: number) => {
        const res = await api.delete(`/hms/surgery-packages/${id}`);
        return res.data;
    },
    getVisitingDoctors: async () => {
        const res = await api.get('/hms/visiting-doctors');
        return res.data;
    },
    createVisitingDoctor: async (data: { name: string; specialization?: string; phone?: string; linkedDoctorId?: number }) => {
        const res = await api.post('/hms/visiting-doctors', data);
        return res.data;
    },

    // Regular doctors (for ward/nursery)
    getClinicDoctors: async () => {
        const res = await api.get('/admin/doctors');
        return res.data.doctors || res.data;
    },

    // Admissions
    createAdmission: async (data: any) => {
        const res = await api.post('/hms/admissions', data);
        return res.data;
    },
    getActiveAdmissions: async () => {
        const res = await api.get('/hms/admissions/active');
        return res.data;
    },
    getAdmissions: async (params?: any) => {
        const res = await api.get('/hms/admissions', { params });
        return res.data;
    },
    getAdmissionDetails: async (id: number) => {
        const res = await api.get(`/hms/admissions/${id}`);
        return res.data;
    },
    dischargeAdmission: async (id: number) => {
        const res = await api.patch(`/hms/admissions/${id}/discharge`);
        return res.data;
    },
    updateSurgeryTeamSplit: async (id: number, team: any[]) => {
        const res = await api.patch(`/hms/admissions/${id}/team-split`, { team });
        return res.data;
    },

    // Payments / Charges
    addPayment: async (id: number, data: any) => {
        const res = await api.post(`/hms/admissions/${id}/payments`, data);
        return res.data;
    },
    addMultiplePayments: async (id: number, payments: any[]) => {
        const res = await api.post(`/hms/admissions/${id}/payments/multiple`, { payments });
        return res.data;
    },
    addExtraCharge: async (id: number, data: any) => {
        const res = await api.post(`/hms/admissions/${id}/extra-charges`, data);
        return res.data;
    },
    updateExtraCharge: async (id: number, data: any) => {
        const res = await api.put(`/hms/extra-charges/${id}`, data);
        return res.data;
    },
    deleteExtraCharge: async (id: number) => {
        const res = await api.delete(`/hms/extra-charges/${id}`);
        return res.data;
    },

    // Transactional Charges (with performer/void support)
    addAdmissionCharge: async (id: number, data: { hmsServiceId: number; performerDoctorId?: number | null; quantity: number; priceOverride?: number | null; note?: string | null }) => {
        const res = await api.post(`/hms/admissions/${id}/charges`, data);
        return res.data;
    },
    getAdmissionCharges: async (id: number) => {
        const res = await api.get(`/hms/admissions/${id}/charges`);
        return res.data;
    },
    voidAdmissionCharge: async (admissionId: number, chargeId: number, reason: string) => {
        const res = await api.post(`/hms/admissions/${admissionId}/charges/${chargeId}/void`, { reason });
        return res.data;
    },

    // Reports
    getCashFlowReport: async (params?: any) => {
        const res = await api.get('/hms/reports/cash-flow', { params });
        return res.data;
    },
    getInHouseDebtReport: async () => {
        const res = await api.get('/hms/reports/in-house-debt');
        return res.data;
    },
    getPackageProfitabilityReport: async () => {
        const res = await api.get('/hms/reports/package-profitability');
        return res.data;
    },
    getSurgeonSettlementReport: async (params: { doctorId: number; startDate?: string; endDate?: string }) => {
        const res = await api.get('/hms/reports/surgeon-settlement', { params });
        return res.data;
    },
    toggleSurgeonCommissionStatus: async (data: { admissionIds: number[]; status: boolean }) => {
        const res = await api.post('/hms/reports/surgeon-settlement/toggle', data);
        return res.data;
    },
    getInsuranceRevenueReport: async () => {
        const res = await api.get('/hms/reports/insurance-revenue');
        return res.data;
    },
    getDailyCashierSummary: async (params?: { date?: string; startDate?: string; endDate?: string }) => {
        const res = await api.get('/hms/reports/daily-cashier-summary', { params });
        return res.data;
    },
    getOccupancyStatistics: async () => {
        const res = await api.get('/hms/reports/occupancy-statistics');
        return res.data;
    },
    getDoctorRevenueReport: async (params?: { doctorId?: number; startDate?: string; endDate?: string }) => {
        const res = await api.get('/hms/reports/doctor-revenue', { params });
        return res.data;
    },

    // Inventory
    getInventoryItems: async () => {
        const res = await api.get('/hms/inventory/items');
        return res.data;
    },
    createInventoryItem: async (data: any) => {
        const res = await api.post('/hms/inventory/items', data);
        return res.data;
    },
    addStockToItem: async (id: number, data: any) => {
        const res = await api.post(`/hms/inventory/items/${id}/stock`, data);
        return res.data;
    },

    // --- Surgery Roles ---
    getSurgeryRoles: async (): Promise<SurgeryRole[]> => (await api.get('/hms/surgery-roles')).data,
    createSurgeryRole: async (data: any) => (await api.post('/hms/surgery-roles', data)).data,
    updateSurgeryRole: async (id: number, data: any) => (await api.put(`/hms/surgery-roles/${id}`, data)).data,
    deleteSurgeryRole: async (id: number) => (await api.delete(`/hms/surgery-roles/${id}`)).data,

    // HMS Services (Template charges)
    getHmsServices: async () => {
        const res = await api.get('/hms/services');
        return res.data;
    },
    createHmsService: async (data: any) => {
        const res = await api.post('/hms/services', data);
        return res.data;
    },
    updateHmsService: async (id: number, data: any) => {
        const res = await api.put(`/hms/services/${id}`, data);
        return res.data;
    },
    deleteHmsService: async (id: number) => {
        const res = await api.delete(`/hms/services/${id}`);
        return res.data;
    },

    // HMS Service Doctor Rules (Revenue calculation rules)
    getHmsServiceRules: async (serviceId: number) => {
        const res = await api.get(`/hms/services/${serviceId}/rules`);
        return res.data;
    },
    createHmsServiceRule: async (serviceId: number, data: { doctorId: number; revenueType: 'FIXED' | 'PERCENTAGE'; amount: number }) => {
        const res = await api.post(`/hms/services/${serviceId}/rules`, data);
        return res.data;
    },
    updateHmsServiceRule: async (ruleId: number, data: any) => {
        const res = await api.put(`/hms/services/rules/${ruleId}`, data);
        return res.data;
    },
    deleteHmsServiceRule: async (ruleId: number) => {
        const res = await api.delete(`/hms/services/rules/${ruleId}`);
        return res.data;
    },

    // Shifts
    openShift: async (data: { initialBalance: number; notes?: string }) => {
        const res = await api.post('/hms/shifts/open', data);
        return res.data;
    },
    getCurrentShift: async () => {
        const res = await api.get('/hms/shifts/current');
        return res.data;
    },
    handoverShift: async (id: number, data: { handedOverToId: number; notes?: string }) => {
        const res = await api.post(`/hms/shifts/${id}/handover`, data);
        return res.data;
    },
    listHandovers: async () => {
        const res = await api.get('/hms/shifts/handovers');
        return res.data;
    },

    // Analytics
    getClinicCapacity: async () => {
        const res = await api.get('/hms/analytics/clinic-capacity');
        return res.data;
    },
    getDailyRevenueSummary: async () => {
        const res = await api.get('/hms/analytics/daily-revenue');
        return res.data;
    },

    // Reports
    getDoctorRevenueReport: async ({ doctorId, startDate, endDate }: { doctorId?: number; startDate?: string; endDate?: string }) => {
        const params: Record<string, string> = {};
        if (doctorId) params.doctorId = String(doctorId);
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        const res = await api.get('/hms/reports/doctor-revenue', { params });
        return res.data;
    }
};
