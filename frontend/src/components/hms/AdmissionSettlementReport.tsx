import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Calendar, DollarSign, Users, Bed, CreditCard, FileText, Filter } from 'lucide-react';

interface AdmissionSettlementData {
    admissionId: number;
    admissionNumber: string;
    admissionType: 'WARD' | 'SURGERY' | 'NURSERY';
    status: 'ACTIVE' | 'DISCHARGED' | 'TRANSFERRED';
    entryDate: string;
    exitDate?: string;
    stayDays: number;
    patient: {
        name: string;
        mRN: string;
        phone: string;
    };
    accommodation?: {
        ward: string;
        room: string;
        bed: string;
    };
    primaryDoctor?: {
        name: string;
        specialization: string;
    };
    visitingDoctor?: {
        name: string;
        specialization: string;
    };
    surgeryPackage?: {
        name: string;
        price: number;
    };
    externalParty?: {
        name: string;
        discountRate: number;
    };
    financialSummary: {
        totalCharges: number;
        totalPaid: number;
        balance: number;
        totalDoctorRevenue: number;
        hospitalRevenue: number;
        status: 'PAID' | 'PARTIAL' | 'OUTSTANDING';
    };
    chargesBreakdown: {
        byCategory: Record<string, { count: number; totalAmount: number; doctorRevenue: number }>;
        totalCharges: number;
        totalChargeAmount: number;
    };
    paymentsBreakdown: {
        byMethod: Record<string, { count: number; totalAmount: number }>;
        totalPayments: number;
        totalPaymentAmount: number;
    };
    createdBy: string;
    createdAt: string;
}

interface ReportSummary {
    totalAdmissions: number;
    totalRevenue: number;
    totalPaid: number;
    totalBalance: number;
    totalDoctorRevenue: number;
    admissionsByType: Record<string, number>;
    admissionsByStatus: Record<string, number>;
}

const AdmissionSettlementReport: React.FC = () => {
    const [filters, setFilters] = useState({
        startDate: '',
        endDate: '',
        admissionType: '',
        status: ''
    });

    const { data: reportData, isLoading, error } = useQuery({
        queryKey: ['admission-settlement-report', filters],
        queryFn: async () => {
            const params = new URLSearchParams();
            if (filters.startDate) params.append('startDate', filters.startDate);
            if (filters.endDate) params.append('endDate', filters.endDate);
            if (filters.admissionType) params.append('admissionType', filters.admissionType);
            if (filters.status) params.append('status', filters.status);

            const response = await fetch(`/api/hms/reports/admission-settlement?${params}`);
            if (!response.ok) throw new Error('Failed to fetch report');
            return response.json();
        }
    });

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-EG', {
            style: 'currency',
            currency: 'EGP'
        }).format(amount);
    };

    const getStatusColor = (status: string) => {
        const colors = {
            'PAID': 'bg-green-100 text-green-800',
            'PARTIAL': 'bg-yellow-100 text-yellow-800',
            'OUTSTANDING': 'bg-red-100 text-red-800',
            'ACTIVE': 'bg-blue-100 text-blue-800',
            'DISCHARGED': 'bg-gray-100 text-gray-800',
            'TRANSFERRED': 'bg-purple-100 text-purple-800'
        };
        return colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    const getAdmissionTypeColor = (type: string) => {
        const colors = {
            'WARD': 'bg-blue-100 text-blue-800',
            'SURGERY': 'bg-orange-100 text-orange-800',
            'NURSERY': 'bg-pink-100 text-pink-800'
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
                <span className="ml-3 text-gray-600">Loading settlement report...</span>
            </div>
        );
    }

    if (error) {
        return (
            <div className="text-center py-8">
                <div className="text-red-600 mb-2">Error loading report</div>
                <button
                    onClick={() => window.location.reload()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                    Retry
                </button>
            </div>
        );
    }

    const { summary, admissions } = reportData || { summary: {}, admissions: [] };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                    <FileText className="h-6 w-6 mr-2" />
                    Admission Settlement Report
                </h2>

                {/* Filters */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            <Calendar className="h-4 w-4 inline mr-1" />
                            Start Date
                        </label>
                        <input
                            type="date"
                            value={filters.startDate}
                            onChange={(e) => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date
                        </label>
                        <input
                            type="date"
                            value={filters.endDate}
                            onChange={(e) => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Admission Type
                        </label>
                        <select
                            value={filters.admissionType}
                            onChange={(e) => setFilters(prev => ({ ...prev, admissionType: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Types</option>
                            <option value="WARD">Ward</option>
                            <option value="SURGERY">Surgery</option>
                            <option value="NURSERY">Nursery</option>
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Status
                        </label>
                        <select
                            value={filters.status}
                            onChange={(e) => setFilters(prev => ({ ...prev, status: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <option value="">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="DISCHARGED">Discharged</option>
                            <option value="TRANSFERRED">Transferred</option>
                        </select>
                    </div>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                        <div className="text-sm text-blue-600 font-medium">Total Admissions</div>
                        <div className="text-2xl font-bold text-blue-900">{summary.totalAdmissions || 0}</div>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg">
                        <div className="text-sm text-green-600 font-medium flex items-center">
                            <DollarSign className="h-4 w-4 mr-1" />
                            Total Revenue
                        </div>
                        <div className="text-2xl font-bold text-green-900">
                            {formatCurrency(summary.totalRevenue || 0)}
                        </div>
                    </div>

                    <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-sm text-purple-600 font-medium">Total Paid</div>
                        <div className="text-2xl font-bold text-purple-900">
                            {formatCurrency(summary.totalPaid || 0)}
                        </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg">
                        <div className="text-sm text-yellow-600 font-medium">Balance</div>
                        <div className="text-2xl font-bold text-yellow-900">
                            {formatCurrency(summary.totalBalance || 0)}
                        </div>
                    </div>

                    <div className="bg-indigo-50 p-4 rounded-lg">
                        <div className="text-sm text-indigo-600 font-medium flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            أجر الطبيب
                        </div>
                        <div className="text-2xl font-bold text-indigo-900">
                            {formatCurrency(summary.totalDoctorRevenue || 0)}
                        </div>
                    </div>

                    <div className="bg-pink-50 p-4 rounded-lg">
                        <div className="text-sm text-pink-600 font-medium">Hospital Revenue</div>
                        <div className="text-2xl font-bold text-pink-900">
                            {formatCurrency((summary.totalRevenue || 0) - (summary.totalDoctorRevenue || 0))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Admissions Table */}
            <div className="bg-white rounded-lg shadow-md overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-200">
                    <h3 className="text-lg font-semibold text-gray-900">Admission Details</h3>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Admission #
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Type
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Patient
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Entry Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Exit Date
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Stay Days
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Room/Bed
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Total Charges
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Paid
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Balance
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    Status
                                </th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {admissions.map((admission: AdmissionSettlementData) => (
                                <tr key={admission.admissionId} className="hover:bg-gray-50">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                                        {admission.admissionNumber}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getAdmissionTypeColor(admission.admissionType)}`}>
                                            {admission.admissionType}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 text-sm text-gray-900">
                                        <div>
                                            <div className="font-medium">{admission.patient.name}</div>
                                            <div className="text-gray-500">{admission.patient.mRN}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {format(new Date(admission.entryDate), 'dd MMM yyyy')}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {admission.exitDate ? format(new Date(admission.exitDate), 'dd MMM yyyy') : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {admission.stayDays}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {admission.accommodation ? (
                                            <div className="flex items-center">
                                                <Bed className="h-4 w-4 mr-1" />
                                                {admission.accommodation.ward}-{admission.accommodation.room}/{admission.accommodation.bed}
                                            </div>
                                        ) : '-'}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatCurrency(admission.financialSummary.totalCharges)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                                        {formatCurrency(admission.financialSummary.totalPaid)}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                                        <span className={admission.financialSummary.balance >= 0 ? 'text-red-600' : 'text-green-600'}>
                                            {formatCurrency(admission.financialSummary.balance)}
                                        </span>
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap">
                                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(admission.financialSummary.status)}`}>
                                            {admission.financialSummary.status}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdmissionSettlementReport;
