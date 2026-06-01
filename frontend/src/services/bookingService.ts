import api from '../lib/api';

export interface ServiceItem {
    id: number;
    name: string;
    type?: 'SERVICE' | 'SUPPLY';
    price: number;
    durationMins?: number;
}

export interface BookingData {
    patientFirstName?: string;
    patientLastName?: string;
    patientDateOfBirth?: string;
    patientPhone?: string;
    patientEmail?: string;
    externalPartyId?: number;
    clinicId?: number;
    clinicName?: string;
    serviceIds?: number[];
    services?: ServiceItem[];
    serviceQuantities?: Record<number, number>;
    doctorId?: number;
    doctorName?: string;
    notes?: string;
    paidAmount?: number;
    startTime?: string;
}

export interface ClinicCapacity {
    id: number;
    name: string;
    maxBookingsPerDay: number;
    todayCount: number;
}

export const bookingService = {
    // Get today's capacity for every clinic
    getClinicCapacity: async (): Promise<ClinicCapacity[]> => {
        const response = await api.get('/booking/clinic-capacity');
        return response.data;
    },


    // Get all clinics
    getClinics: async () => {
        const response = await api.get('/booking/clinics');
        return response.data;
    },

    // Get services for a clinic
    getServicesByClinic: async (clinicId: number) => {
        const response = await api.get(`/booking/services/${clinicId}`);
        return response.data;
    },

    // Get doctors for a clinic
    getDoctorsByClinic: async (clinicId: number) => {
        const response = await api.get(`/booking/doctors/${clinicId}`);
        return response.data;
    },

    // Get available time slots
    getAvailableSlots: async (doctorId: number, date: string) => {
        const response = await api.get(
            `/booking/available-slots?doctorId=${doctorId}&date=${date}`
        );
        return response.data;
    },

    // Book appointment
    createBooking: async (data: BookingData) => {
        const response = await api.post('/booking/book', {
            patientFirstName: data.patientFirstName,
            patientLastName: data.patientLastName,
            patientDateOfBirth: data.patientDateOfBirth,
            patientPhone: data.patientPhone,
            patientEmail: data.patientEmail,
            clinicId: data.clinicId,
            serviceIds: data.serviceIds,
            serviceQuantities: data.serviceQuantities,
            doctorId: data.doctorId,
            notes: data.notes,
            externalPartyId: data.externalPartyId,
            paidAmount: data.paidAmount,
            startTime: data.startTime,
        });
        return response.data;
    },

    // Get appointment ticket
    getAppointmentTicket: async (appointmentId: number) => {
        const response = await api.get(`/booking/ticket/${appointmentId}`);
        return response.data;
    },
};
