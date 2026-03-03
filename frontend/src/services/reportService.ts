import api from '../lib/api';

export interface ReservationFilters {
    startDate?: string;
    endDate?: string;
    status?: string;
    clinicId?: number;
    doctorId?: number;
    receptionistId?: number;
    search?: string;
    page?: number;
    limit?: number;
}

export interface ReservationStats {
    total: number;
    confirmed: number;
    cancelled: number;
    completed: number;
    totalAmount: number;
}

export interface Reservation {
    id: number;
    reservationNumber: string;
    ticketId: string;
    queueNumber?: number;
    startTime: string;
    endTime: string;
    status: string;
    notes?: string;
    patient: {
        id: number;
        firstName: string;
        lastName: string;
        mRN: string;
        phone?: string;
        externalParty?: {
            id: number;
            name: string;
            discountRate: number;
        };
    };
    doctor: {
        id: number;
        name: string;
    };
    clinic: {
        id: number;
        name: string;
    };
    services: {
        id: number;
        price: number;
        service: {
            id: number;
            name: string;
            price: number;
        };
    }[];
    createdBy?: {
        id: number;
        username: string;
        role: string;
    };
    cancelledBy?: {
        id: number;
        username: string;
        role: string;
    };
    invoice?: {
        id: number;
        amount: number;
        paidAmount: number;
        status: string;
        paymentMethod?: string;
    };
}

export interface PaginationInfo {
    page: number;
    limit: number;
    totalCount: number;
    totalPages: number;
}

export interface ReservationsResponse {
    appointments: Reservation[];
    stats: ReservationStats;
    pagination: PaginationInfo;
}

export interface Receptionist {
    id: number;
    username: string;
    createdAt: string;
}

export interface ReceptionistReportSummary {
    totalBookings: number;
    confirmedBookings: number;
    cancelledBookings: number;
    completedBookings: number;
    totalRevenue: number;
}

export interface ReceptionistRecord extends Reservation {
    isReceipt?: boolean;
    receiptId?: number;
    transactionTime?: string;
    paidAmount?: number;
}

export interface ReceptionistReport {
    receptionist: {
        id: number;
        username: string;
        role: string;
    };
    summary: ReceptionistReportSummary;
    records: ReceptionistRecord[];
}

export interface ClinicSummary {
    clinicId: number;
    clinicName: string;
    patientCount: number;
    totalBilled: number;
    totalPaid: number;
    outstandingBalance: number;
}

export interface SummaryReportResponse {
    clinics: ClinicSummary[];
    grandTotals: {
        patientCount: number;
        totalBilled: number;
        totalPaid: number;
        outstandingBalance: number;
    };
}

export interface DetailedReportTotals {
    totalBilled: number;
    totalPaid: number;
    outstanding: number;
    patientCount: number;
    totalAppointments: number;
    cancelledCount: number;
}

export interface DetailedReportResponse {
    clinic: { id: number; name: string };
    appointments: Reservation[];
    totals: DetailedReportTotals;
}

export interface DoctorRevenueResponse {
    doctor: {
        name: string;
        specialization: string | null;
        clinic: { name: string };
    };
    dailyData: {
        date: string;
        bookedTickets: number;
        totalRevenue: number;
        doctorAmount: number;
    }[];
    grandTotals: {
        bookedTickets: number;
        totalRevenue: number;
        doctorAmount: number;
    };
}

export interface DoctorSalaryRow {
    date: string;
    serviceName: string;
    count: number;
    totalAmount: number;
    dueAmount: number;
}

export interface DoctorSalaryResponse {
    doctor: {
        name: string;
        specialization: string | null;
        clinic: { name: string } | null;
    };
    rows: DoctorSalaryRow[];
    grandTotals: {
        totalAmount: number;
        dueAmount: number;
    };
}

export const reportService = {
    // Get all reservations with filters
    getAllReservations: async (filters: ReservationFilters): Promise<ReservationsResponse> => {
        const params = new URLSearchParams();

        if (filters.startDate) params.append('startDate', filters.startDate);
        if (filters.endDate) params.append('endDate', filters.endDate);
        if (filters.status) params.append('status', filters.status);
        if (filters.clinicId) params.append('clinicId', filters.clinicId.toString());
        if (filters.doctorId) params.append('doctorId', filters.doctorId.toString());
        if (filters.receptionistId) params.append('receptionistId', filters.receptionistId.toString());
        if (filters.search) params.append('search', filters.search);
        if (filters.page) params.append('page', filters.page.toString());
        if (filters.limit) params.append('limit', filters.limit.toString());

        const response = await api.get(`/reports/reservations?${params.toString()}`);
        return response.data;
    },

    // Cancel appointment
    cancelAppointment: async (id: number): Promise<Reservation> => {
        const response = await api.put(`/reports/reservations/${id}/cancel`, {});
        return response.data;
    },

    // Get all receptionists
    getAllReceptionists: async (): Promise<Receptionist[]> => {
        const response = await api.get('/reports/receptionists');
        return response.data;
    },

    // Get receptionist report
    getReceptionistReport: async (
        id: number,
        startDate?: string,
        endDate?: string
    ): Promise<ReceptionistReport> => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(
            `/reports/receptionists/${id}?${params.toString()}`
        );
        return response.data;
    },

    // Get summary report (all clinics aggregated)
    getSummaryReport: async (
        startDate?: string,
        endDate?: string
    ): Promise<SummaryReportResponse> => {
        const params = new URLSearchParams();
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(`/reports/summary?${params.toString()}`);
        return response.data;
    },

    // Get detailed report (specific clinic)
    getDetailedReport: async (
        clinicId: number,
        startDate?: string,
        endDate?: string
    ): Promise<DetailedReportResponse> => {
        const params = new URLSearchParams();
        params.append('clinicId', clinicId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(`/reports/detailed?${params.toString()}`);
        return response.data;
    },

    // Get all clinics (for dropdown)
    getClinics: async (): Promise<{ id: number; name: string }[]> => {
        const response = await api.get('/admin/clinics');
        return response.data;
    },

    // Get doctor revenue report
    getDoctorRevenueReport: async (
        doctorId: number,
        startDate?: string,
        endDate?: string
    ): Promise<DoctorRevenueResponse> => {
        const params = new URLSearchParams();
        params.append('doctorId', doctorId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(`/reports/doctor-revenue?${params.toString()}`);
        return response.data;
    },

    // Get doctor salary detailed report
    getDoctorSalaryReport: async (
        doctorId: number,
        startDate?: string,
        endDate?: string
    ): Promise<DoctorSalaryResponse> => {
        const params = new URLSearchParams();
        params.append('doctorId', doctorId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(`/reports/doctor-salary?${params.toString()}`);
        return response.data;
    },

    // Get external party settlement report
    getExternalPartyReport: async (
        partyId: number,
        startDate?: string,
        endDate?: string
    ): Promise<ExternalPartyReportResponse> => {
        const params = new URLSearchParams();
        params.append('externalPartyId', partyId.toString());
        if (startDate) params.append('startDate', startDate);
        if (endDate) params.append('endDate', endDate);

        const response = await api.get(`/reports/external-party?${params.toString()}`);
        return response.data;
    },
};

export interface ExternalPartyReportRecord {
    id: number;
    reservationNumber: string;
    startTime: string;
    status: string;
    patient: {
        firstName: string;
        lastName: string;
        mRN: string;
    };
    doctor: { name: string };
    clinic: { name: string };
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    invoiceStatus: string | null;
}

export interface ExternalPartyReportResponse {
    party: {
        id: number;
        name: string;
        discountRate: number;
    };
    records: ExternalPartyReportRecord[];
    grandTotals: {
        totalAmount: number;
        paidAmount: number;
        remainingAmount: number;
    };
}


