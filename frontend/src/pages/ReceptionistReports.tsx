import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { reportService } from '@/services/reportService';
import { useAuth } from '@/contexts/AuthContext';
import type {
    Receptionist,
    ReceptionistReport as ReportData,
} from '@/services/reportService';
import { Calendar, DollarSign, FileText, User } from 'lucide-react';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';

export default function ReceptionistReports() {
    const { user } = useAuth();
    const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
    const [selectedReceptionist, setSelectedReceptionist] = useState<number | null>(null);
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    useEffect(() => {
        loadReceptionists();
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    const loadReceptionists = async () => {
        try {
            const data = await reportService.getAllReceptionists();
            setReceptionists(data);
        } catch (error) {
            console.error('Failed to load receptionists:', error);
        }
    };

    const loadReport = async () => {
        if (!selectedReceptionist) return;

        try {
            setLoading(true);
            const data = await reportService.getReceptionistReport(
                selectedReceptionist,
                startDate,
                endDate
            );
            setReport(data);
        } catch (error: any) {
            console.error('Failed to load report:', error);
            alert(error.response?.data?.error || t('common.error.load'));
        } finally {
            setLoading(false);
        }
    };

    const printLang = settings?.printLanguage || i18n.language;

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'CONFIRMED':
                return 'bg-blue-100 text-blue-800';
            case 'CANCELLED':
                return 'bg-red-100 text-red-800';
            case 'COMPLETED':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <>
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-content, .printable-content * {
                        visibility: visible;
                    }
                    .printable-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-header {
                        display: block !important;
                    }
                    .print-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        padding-top: 10px;
                        background: white;
                    }
                }
                @page {
                    size: portrait;
                    margin: 5mm;
                }
                .print-header {
                    display: none;
                }
            `}</style>

            <div className="printable-content">
                <div className="print-header mb-6 text-center border-b-2 border-slate-300 pb-4">
                    {settings?.headerImageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                            src={`http://localhost:3000${settings.headerImageUrl}`}
                            alt="Hospital Header"
                            className="max-h-24 object-contain mx-auto mb-2"
                        />
                    ) : (
                        <h1 className="text-3xl font-bold text-slate-900">{settings?.systemName || t('app.hospitalName', { lng: printLang })} - {t('admin.reports.printHeader', { lng: printLang })}</h1>
                    )}
                    <p className="text-slate-600 font-medium mt-2">{t('admin.reports.selectReceptionist')}: {report?.receptionist?.username}</p>
                </div>

                {/* Filters */}
                <div className="bg-white p-6 rounded-lg shadow mb-6 no-print">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <User className="h-4 w-4 inline mr-1" />
                                {t('admin.reports.selectReceptionist')}
                            </label>
                            <select
                                value={selectedReceptionist || ''}
                                onChange={(e) => setSelectedReceptionist(Number(e.target.value))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">{t('admin.reports.chooseReceptionist')}</option>
                                {receptionists.map((receptionist) => (
                                    <option key={receptionist.id} value={receptionist.id}>
                                        {receptionist.username}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {t('admin.reports.startDate')}
                            </label>
                            <input
                                type="date"
                                value={startDate}
                                onChange={(e) => setStartDate(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {t('admin.reports.endDate')}
                            </label>
                            <input
                                type="date"
                                value={endDate}
                                onChange={(e) => setEndDate(e.target.value)}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>
                        <div className="flex items-end">
                            <Button
                                onClick={loadReport}
                                disabled={!selectedReceptionist || loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                <FileText className="h-4 w-4 mr-2" />
                                {loading ? t('common.loading') : t('admin.reports.generate')}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Report Summary */}
                {report && (
                    <>
                        <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white p-6 rounded-lg shadow mb-6 no-print">
                            <div className="flex items-center gap-3 mb-4">
                                <div className="h-12 w-12 bg-white/20 rounded-full flex items-center justify-center">
                                    <User className="h-6 w-6" />
                                </div>
                                <div>
                                    <h2 className="text-2xl font-bold">{report.receptionist.username}</h2>
                                    <p className="text-blue-100">{t('admin.reports.printHeader')}</p>
                                </div>
                            </div>
                        </div>

                        {/* Statistics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6 no-print">
                            <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                                <p className="text-sm text-slate-600 mb-1">{t('admin.reports.summary.totalBookings')}</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {report.summary.totalBookings}
                                </p>
                            </div>
                            <div className="bg-blue-50 p-4 rounded-lg shadow border border-blue-200">
                                <p className="text-sm text-blue-600 mb-1">{t('admin.reports.summary.confirmed')}</p>
                                <p className="text-2xl font-bold text-blue-900">
                                    {report.summary.confirmedBookings}
                                </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg shadow border border-green-200">
                                <p className="text-sm text-green-600 mb-1">{t('admin.reports.summary.completed')}</p>
                                <p className="text-2xl font-bold text-green-900">
                                    {report.summary.completedBookings}
                                </p>
                            </div>
                            <div className="bg-red-50 p-4 rounded-lg shadow border border-red-200">
                                <p className="text-sm text-red-600 mb-1">{t('admin.reports.summary.cancelled')}</p>
                                <p className="text-2xl font-bold text-red-900">
                                    {report.summary.cancelledBookings}
                                </p>
                            </div>
                            <div className="bg-emerald-50 p-4 rounded-lg shadow border border-emerald-200">
                                <div className="flex items-center gap-2 mb-1">
                                    <DollarSign className="h-4 w-4 text-emerald-600" />
                                    <p className="text-sm text-emerald-600">{t('admin.reports.summary.totalRevenue')}</p>
                                </div>
                                <p className="text-2xl font-bold text-emerald-900">
                                    ${report.summary.totalRevenue.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {/* Appointments Table */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200">
                                <h3 className="text-lg font-semibold text-slate-900">
                                    {t('admin.reports.table.title')}
                                </h3>
                            </div>
                            {report.records.length === 0 ? (
                                <div className="p-8 text-center text-slate-600">
                                    {t('admin.reports.table.noAppointments')}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.number')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.patient')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.clinic')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.doctor')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider print:hidden">
                                                    {t('reservations.table.service')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.dateTime')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reports.summary.totalPaid')}
                                                </th>
                                                <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                    {t('reservations.table.status')}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-200">
                                            {report.records.map((record) => (
                                                <tr key={record.receiptId || record.id} className="hover:bg-slate-50">
                                                    <td className="px-4 py-3 text-sm font-medium text-blue-600">
                                                        {record.reservationNumber}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900">
                                                        <div>
                                                            <p className="font-medium">
                                                                {record.patient.firstName}{' '}
                                                                {record.patient.lastName}
                                                            </p>
                                                            <p className="text-xs text-slate-500 print:hidden">
                                                                {record.patient.mRN}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900">
                                                        {record.clinic.name}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900">
                                                        {record.doctor.name}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900 print:hidden">
                                                        {record.services.map(s => s.service.name).join(', ')}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm text-slate-900">
                                                        <div>
                                                            <p className="flex items-center gap-1">
                                                                <Calendar className="h-3 w-3" />
                                                                {formatDate(record.transactionTime || record.startTime)}
                                                            </p>
                                                            <p className="text-xs text-slate-500">
                                                                {formatTime(record.transactionTime || record.startTime)}
                                                            </p>
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-sm font-medium text-slate-900">
                                                        ${(record.paidAmount || 0).toFixed(2)}
                                                    </td>
                                                    <td className="px-4 py-3 text-sm">
                                                        <span
                                                            className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                                                record.status
                                                            )}`}
                                                        >
                                                            {t(`reservations.status.${record.status.toLowerCase()}`)}
                                                        </span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="hidden print:table-footer-group bg-slate-50 border-t-2 border-slate-300">
                                            <tr>
                                                <td colSpan={5} className="px-4 py-4 text-right text-sm font-bold text-slate-900 border-r border-slate-200">
                                                    {t('admin.reports.summary.totalBookings')}: {report.summary.totalBookings}
                                                    <span className="mx-4">|</span>
                                                    {t('admin.reports.summary.totalRevenue')}
                                                </td>
                                                <td colSpan={2} className="px-4 py-4 text-left text-lg font-bold text-blue-700">
                                                    ${report.summary.totalRevenue.toFixed(2)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        <div className="hidden print:flex print-footer justify-between items-center text-sm text-slate-500 border-t border-slate-300">
                            <p>{t('admin.reports.printedBy', 'Printed by')}: {user?.username}</p>
                            <p>
                                {formatDate(new Date().toISOString())}{' '}
                                {formatTime(new Date().toISOString())}
                            </p>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
