import api from '../lib/api';

export interface Appointment {
    id: number;
    patientId: number;
    doctorId: number;
    clinicId: number;
    startTime: string;
    endTime: string;
    status: string;
    notes?: string;
    createdAt: string;
    updatedAt: string;
}

const appointmentService = {
    getDoctorAvailability: async (doctorId: number, date: string): Promise<any> => {
        const response = await api.get('/appointments/availability', { params: { doctorId, date } });
        return response.data;
    },

    createAppointment: async (data: any): Promise<Appointment> => {
        const response = await api.post('/appointments', data);
        return response.data;
    }
};

export default appointmentService;
