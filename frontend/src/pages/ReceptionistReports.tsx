import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { reportService } from '@/services/reportService';
import { useAuth } from '@/contexts/AuthContext';
import type {
    Receptionist,
    ReceptionistReport as ReportData,
} from '@/services/reportService';
import { Calendar, DollarSign, FileText, User, Printer, Loader2 } from 'lucide-react';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';
import PrintableLayout from '@/components/PrintableLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ReceptionistReports() {
    const { user } = useAuth();
    const [receptionists, setReceptionists] = useState<Receptionist[]>([]);
    const [selectedReceptionist, setSelectedReceptionist] = useState<number | null>(null);
    const [report, setReport] = useState<ReportData | null>(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({ contentRef: printRef });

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
            const data = await reportService.getReceptionistReport(selectedReceptionist, startDate, endDate);
            setReport(data);
        } catch (error: any) {
            console.error('Failed to load report:', error);
            alert(error.response?.data?.error || t('common.error.load'));
        } finally {
            setLoading(false);
        }
    };

    const printLang = settings?.printLanguage || i18n.language;

    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
        });

    const formatTime = (dateString: string) =>
        new Date(dateString).toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true,
        });

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div className="space-y-6">

            {/* Filter bar */}
            <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                    <User className="h-4 w-4 text-slate-400" />
                    <select
                        value={selectedReceptionist || ''}
                        onChange={(e) => setSelectedReceptionist(Number(e.target.value))}
                        className="border-0 text-sm focus:ring-0 p-0 outline-none bg-transparent min-w-[160px]"
                    >
                        <option value="">{t('admin.reports.chooseReceptionist')}</option>
                        {receptionists.map((rec) => (
                            <option key={rec.id} value={rec.id}>{rec.username}</option>
                        ))}
                    </select>
                </div>
                <div className="flex gap-3 items-center flex-wrap">
                    <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                        <Calendar className="h-4 w-4 text-slate-400" />
                        <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={startDate} onChange={e => setStartDate(e.target.value)} />
                        <span className="text-slate-300">–</span>
                        <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={endDate} onChange={e => setEndDate(e.target.value)} />
                    </div>
                    <button
                        onClick={loadReport}
                        disabled={!selectedReceptionist || loading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                        {loading ? t('common.loading') : t('admin.reports.generate')}
                    </button>
                    {report && (
                        <button
                            onClick={() => handlePrint()}
                            className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
                        >
                            <Printer className="h-4 w-4" /> {t('common.print')}
                        </button>
                    )}
                </div>
            </div>

            {report && (
                <>
                    {/* Stat Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
                        <Card className="bg-white border shadow-sm">
                            <CardContent className="p-6">
                                <p className="text-sm text-slate-500 font-medium">{t('admin.reports.summary.totalBookings')}</p>
                                <h3 className="text-3xl font-bold mt-1 text-slate-800">{report.summary.totalBookings}</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('admin.reports.summary.confirmed')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.summary.confirmedBookings}</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('admin.reports.summary.completed')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.summary.completedBookings}</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('admin.reports.summary.cancelled')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.summary.cancelledBookings}</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
                            <CardContent className="p-6">
                                <div className="flex items-center gap-2 mb-1">
                                    <DollarSign className="h-4 w-4 opacity-80" />
                                    <p className="opacity-80 text-sm font-medium">{t('admin.reports.summary.totalRevenue')}</p>
                                </div>
                                <h3 className="text-3xl font-bold mt-1">{report.summary.totalRevenue.toFixed(2)} جنيه</h3>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Table card */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                {report.receptionist.username} — {t('admin.reports.table.title')}
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div ref={printRef} className="print:block">
                                <PrintableLayout
                                    title={t('admin.reports.printHeader', { lng: printLang })}
                                    subtitle={`${t('admin.reports.selectReceptionist')}: ${report.receptionist.username || ''}`}
                                    printedBy={user?.username}
                                    showInUI={false}
                                >
                                    {report.records.length === 0 ? (
                                        <div className="p-8 text-center text-slate-600">{t('admin.reports.table.noAppointments')}</div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b bg-slate-50">
                                                        <th className="p-3 font-semibold text-slate-600 text-left">{t('reservations.table.number')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-left">{t('reservations.table.patient')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-left">{t('reservations.table.clinic')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-left">{t('reservations.table.doctor')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-left">{t('reservations.table.dateTime')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.totalPaid')}</th>
                                                        <th className="p-3 font-semibold text-slate-600 text-center">{t('reservations.table.status')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {report.records.map((record) => (
                                                        <tr key={record.receiptId || record.id} className="border-b hover:bg-slate-50 transition">
                                                            <td className="p-3 text-sm font-medium text-blue-600">{record.reservationNumber}</td>
                                                            <td className="p-3 text-sm text-slate-900">
                                                                <p className="font-medium">{record.patient.firstName} {record.patient.lastName}</p>
                                                                <p className="text-xs text-slate-400 print:hidden">{record.patient.mRN}</p>
                                                            </td>
                                                            <td className="p-3 text-sm text-slate-900">{record.clinic.name}</td>
                                                            <td className="p-3 text-sm text-slate-900">{record.doctor.name}</td>
                                                            <td className="p-3 text-sm text-slate-900">
                                                                <p className="flex items-center gap-1">
                                                                    <Calendar className="h-3 w-3" />
                                                                    {formatDate(record.transactionTime || record.startTime)}
                                                                </p>
                                                                <p className="text-xs text-slate-500">{formatTime(record.transactionTime || record.startTime)}</p>
                                                            </td>
                                                            <td className="p-3 text-sm font-medium text-right text-slate-900">
                                                                {(record.paidAmount || 0).toFixed(2)} جنيه
                                                            </td>
                                                            <td className="p-3 text-sm text-center">
                                                                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(record.status)}`}>
                                                                    {t(`reservations.status.${record.status.toLowerCase()}`)}
                                                                </span>
                                                            </td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold">
                                                    <tr>
                                                        <td colSpan={5} className="p-3 text-right text-slate-900 text-sm">
                                                            {t('admin.reports.summary.totalBookings')}: {report.summary.totalBookings}
                                                            <span className="mx-3">|</span>
                                                            {t('admin.reports.summary.totalRevenue')}:
                                                        </td>
                                                        <td className="p-3 text-right text-blue-700 text-base">{report.summary.totalRevenue.toFixed(2)} جنيه</td>
                                                        <td />
                                                    </tr>
                                                </tfoot>
                                            </table>
                                        </div>
                                    )}
                                </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </>
            )}
        </div>
    );
}
