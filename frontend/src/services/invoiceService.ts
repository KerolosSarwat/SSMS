import api from '../lib/api';

export interface Invoice {
    id: number;
    invoiceNumber: string;
    amount: number;
    paidAmount: number;
    status: 'PAID' | 'PARTIAL' | 'UNPAID' | 'CANCELLED';
    paymentMethod?: string;
    notes?: string;
    patientId: number;
    patient?: {
        firstName: string;
        lastName: string;
        mRN: string;
    };
    appointmentId?: number;
    admissionId?: number;
    createdAt: string;
    updatedAt: string;
}

const invoiceService = {
    getInvoices: async (params?: { page?: number; limit?: number; search?: string; status?: string }): Promise<{ invoices: Invoice[]; pagination: any }> => {
        const response = await api.get('/invoices', { params });
        return response.data;
    },

    getPartiallyPaidInvoices: async (): Promise<Invoice[]> => {
        const response = await api.get('/invoices/partial');
        return response.data;
    },

    createInvoice: async (data: any): Promise<Invoice> => {
        const response = await api.post('/invoices', data);
        return response.data;
    },

    collectPayment: async (id: number, data: { amount: number; paymentMethod: string; notes?: string }): Promise<Invoice> => {
        const response = await api.post(`/invoices/${id}/collect`, data);
        return response.data;
    },

    updateInvoice: async (id: number, data: Partial<Invoice>): Promise<Invoice> => {
        const response = await api.patch(`/invoices/${id}`, data);
        return response.data;
    }
};

export default invoiceService;
