import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { reportService } from '@/services/reportService';
import type {
    ClinicSummary,
    SummaryReportResponse,
    DetailedReportResponse,
    DoctorRevenueResponse,
    DoctorSalaryResponse,
    Reservation,
} from '@/services/reportService';
import {
    FileBarChart,
    FileText,
    Calendar,
    DollarSign,
    Users,
    Printer,
    Building,
    AlertCircle,
    Loader2,
    ChevronDown,
    Building2,
    Stethoscope,
} from 'lucide-react';
import adminService from '@/services/adminService';
import type { SystemSettings, Doctor } from '@/services/adminService';
import ReceptionistReports from './ReceptionistReports';
import ExternalPartyReports from './ExternalPartyReports';
import { useAuth } from '@/contexts/AuthContext';

type TabType = 'summary' | 'detailed' | 'doctorRevenue' | 'doctorSalary' | 'receptionist' | 'externalParty';

export default function Reports() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [activeTab, setActiveTab] = useState<TabType>('summary');
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    // Summary report state
    const [summaryStartDate, setSummaryStartDate] = useState('');
    const [summaryEndDate, setSummaryEndDate] = useState('');
    const [summaryData, setSummaryData] = useState<SummaryReportResponse | null>(null);
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    // Detailed report state
    const [clinics, setClinics] = useState<{ id: number; name: string }[]>([]);
    const [selectedClinicId, setSelectedClinicId] = useState<number | ''>('');
    const [detailedStartDate, setDetailedStartDate] = useState('');
    const [detailedEndDate, setDetailedEndDate] = useState('');
    const [detailedData, setDetailedData] = useState<DetailedReportResponse | null>(null);
    const [detailedLoading, setDetailedLoading] = useState(false);
    const [detailedError, setDetailedError] = useState('');

    // Doctor revenue report state
    const [drRevStartDate, setDrRevStartDate] = useState('');
    const [drRevEndDate, setDrRevEndDate] = useState('');
    const [drRevData, setDrRevData] = useState<DoctorRevenueResponse | null>(null);
    const [drRevLoading, setDrRevLoading] = useState(false);
    const [drRevError, setDrRevError] = useState('');

    // Doctor revenue search state
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<number>(0);
    const [selectedDoctorObj, setSelectedDoctorObj] = useState<Doctor | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);

    // Doctor salary report state
    const [drSalStartDate, setDrSalStartDate] = useState('');
    const [drSalEndDate, setDrSalEndDate] = useState('');
    const [drSalData, setDrSalData] = useState<DoctorSalaryResponse | null>(null);
    const [drSalLoading, setDrSalLoading] = useState(false);
    const [drSalError, setDrSalError] = useState('');
    // Salary report reuses the same doctor dropdown state (selectedDoctor / selectedDoctorObj)

    useEffect(() => {
        loadClinics();
        loadInitialDoctors();
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (activeTab === 'doctorRevenue') {
                searchDoctors(searchQuery);
            }
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery, activeTab]);

    const loadClinics = async () => {
        try {
            const data = await reportService.getClinics();
            setClinics(data);
        } catch (err) {
            console.error('Failed to load clinics:', err);
        }
    };

    const loadInitialDoctors = async () => {
        try {
            const data = await adminService.getAllDoctors({ limit: 20 });
            setDoctors(Array.isArray(data) ? data : (data.doctors || []));
        } catch (error) {
            console.error('Failed to load initial doctors:', error);
        }
    };

    const searchDoctors = async (query: string) => {
        try {
            setIsSearching(true);
            const data = await adminService.getAllDoctors({ search: query, limit: 20 });
            setDoctors(Array.isArray(data) ? data : (data.doctors || []));
        } catch (error) {
            console.error('Failed to search doctors:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const generateSummaryReport = async () => {
        setSummaryLoading(true);
        setSummaryError('');
        try {
            const data = await reportService.getSummaryReport(
                summaryStartDate || undefined,
                summaryEndDate || undefined
            );
            setSummaryData(data);
        } catch (err: any) {
            setSummaryError(err.response?.data?.error || t('common.error.generic'));
        } finally {
            setSummaryLoading(false);
        }
    };

    const generateDetailedReport = async () => {
        if (!selectedClinicId) return;
        setDetailedLoading(true);
        setDetailedError('');
        try {
            const data = await reportService.getDetailedReport(
                selectedClinicId as number,
                detailedStartDate || undefined,
                detailedEndDate || undefined
            );
            setDetailedData(data);
        } catch (err: any) {
            setDetailedError(err.response?.data?.error || t('common.error.generic'));
        } finally {
            setDetailedLoading(false);
        }
    };

    const generateDoctorRevenueReport = async () => {
        if (!selectedDoctor) return;
        setDrRevLoading(true);
        setDrRevError('');
        try {
            const data = await reportService.getDoctorRevenueReport(
                selectedDoctor,
                drRevStartDate || undefined,
                drRevEndDate || undefined
            );
            setDrRevData(data);
        } catch (err: any) {
            setDrRevError(err.response?.data?.error || t('common.error.generic'));
        } finally {
            setDrRevLoading(false);
        }
    };

    const generateDoctorSalaryReport = async () => {
        if (!selectedDoctor) return;
        setDrSalLoading(true);
        setDrSalError('');
        try {
            const data = await reportService.getDoctorSalaryReport(
                selectedDoctor,
                drSalStartDate || undefined,
                drSalEndDate || undefined
            );
            setDrSalData(data);
        } catch (err: any) {
            setDrSalError(err.response?.data?.error || t('common.error.generic'));
        } finally {
            setDrSalLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const formatCurrency = (amount: number) => {
        return `EGP ${amount.toFixed(2)}`;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const formatTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'CONFIRMED': return 'bg-blue-100 text-blue-800';
            case 'COMPLETED': return 'bg-green-100 text-green-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getPaymentStatusColor = (status: string) => {
        switch (status) {
            case 'PAID': return 'bg-green-100 text-green-800';
            case 'PARTIALLY_PAID': return 'bg-amber-100 text-amber-800';
            case 'PENDING': return 'bg-yellow-100 text-yellow-800';
            case 'CANCELLED': return 'bg-red-100 text-red-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const printLang = settings?.printLanguage || i18n.language;

    return (
        <>
            <style>{`
                @media print {
                    /* Setup CSS Counters for page numbers */
                    body {
                        counter-reset: page;
                    }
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
                        background-color: white !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    * {
                        -webkit-print-color-adjust: exact !important;
                        print-color-adjust: exact !important;
                    }
                    .print-table {
                        width: 100%;
                        border-collapse: collapse;
                    }
                    .print-table > thead {
                        display: table-header-group;
                    }
                    .print-table > tfoot {
                        display: table-footer-group;
                    }
                    /* Custom fixed footer with page numbers via CSS pseudo-element injection */
                    .page-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        width: 100%;
                        display: flex;
                        justify-content: space-between;
                        font-size: 0.875rem;
                        color: #64748b; /* slate-500 */
                        border-top: 1px solid #cbd5e1; /* slate-300 */
                        padding-top: 0.5rem;
                    }
                    .page-number::after {
                        counter-increment: page;
                        content: counter(page);
                    }
                    .print-table tr {
                        page-break-inside: avoid;
                    }
                    @page {
                        size: portrait;
                        margin: 10mm 10mm 15mm 10mm; /* Extra bottom margin to prevent body overlap with fixed footer */
                    }
                    .card-border-fix {
                        border: none !important;
                        box-shadow: none !important;
                    }
                }
            `}</style>

            <div className="p-6 space-y-6 flex flex-col min-h-screen print:min-h-0 print:space-y-0 print:block printable-content relative bg-slate-50 print:bg-white print:m-0 print:p-0">
                {/* Header */}
                <div className="flex items-center justify-between no-print">
                    <div>
                        <h2 className="text-3xl font-bold tracking-tight text-slate-900">
                            {t('reports.title')}
                        </h2>
                        <p className="text-slate-500 mt-1">{t('reports.subtitle')}</p>
                    </div>
                    <Button
                        variant="ghost"
                        onClick={handlePrint}
                        className="gap-2"
                    >
                        <Printer className="h-4 w-4" />
                        {t('reports.print')}
                    </Button>
                </div>

                {/* Tabs */}
                <div className="flex gap-1 bg-slate-100 p-1 rounded-lg w-fit print:hidden">
                    <button
                        onClick={() => setActiveTab('summary')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'summary'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <FileBarChart className="h-4 w-4" />
                        {t('reports.tabs.summary')}
                    </button>
                    <button
                        onClick={() => setActiveTab('detailed')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'detailed'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <FileText className="h-4 w-4" />
                        {t('reports.tabs.detailed')}
                    </button>
                    <button
                        onClick={() => setActiveTab('doctorRevenue')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'doctorRevenue'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <Stethoscope className="h-4 w-4" />
                        {t('reports.tabs.doctorRevenue')}
                    </button>
                    <button
                        onClick={() => setActiveTab('doctorSalary')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'doctorSalary'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <DollarSign className="h-4 w-4" />
                        {t('reports.doctorSalary.tabLabel')}
                    </button>
                    <button
                        onClick={() => setActiveTab('receptionist')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'receptionist'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <Users className="h-4 w-4" />
                        {t('admin.reports.header', { defaultValue: 'Receptionist' })}
                    </button>
                    <button
                        onClick={() => setActiveTab('externalParty')}
                        className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${activeTab === 'externalParty'
                            ? 'bg-white text-blue-600 shadow-sm'
                            : 'text-slate-600 hover:text-slate-900'
                            }`}
                    >
                        <Building2 className="h-4 w-4" />
                        {t('externalPartyReport.header', { defaultValue: 'External Party' })}
                    </button>
                </div>

                {/* Summary Report Tab */}
                {activeTab === 'summary' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        {/* Filters */}
                        <Card className="print:hidden">
                            <CardContent className="pt-6">
                                <div className="flex flex-wrap items-end gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.startDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={summaryStartDate}
                                            onChange={(e) => setSummaryStartDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.endDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={summaryEndDate}
                                            onChange={(e) => setSummaryEndDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <Button
                                        onClick={generateSummaryReport}
                                        disabled={summaryLoading}
                                        className="gap-2"
                                    >
                                        {summaryLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <FileBarChart className="h-4 w-4" />
                                        )}
                                        {t('reports.generate')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {summaryError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />
                                {summaryError}
                            </div>
                        )}

                        {/* Summary Report Print/Screen Wrapper */}
                        <table className="w-full print-table">
                            <thead className="hidden print:table-header-group">
                                <tr>
                                    <td>
                                        <div className="mb-6 border-b-2 border-slate-300 pb-4">
                                            <div className="flex justify-between items-center">
                                                {/* Left: Logo */}
                                                <div className="w-1/3 flex justify-start">
                                                    {settings?.headerImageUrl && (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={`http://localhost:3000${settings.headerImageUrl}`}
                                                            alt="Hospital Header"
                                                            className="max-h-20 object-contain"
                                                        />
                                                    )}
                                                </div>

                                                {/* Center: Report Name */}
                                                <div className="w-1/3 text-center">
                                                    <h1 className="text-2xl font-bold text-slate-900">
                                                        {t('reports.summary.printTitle', { lng: printLang })}
                                                    </h1>
                                                    {(summaryStartDate || summaryEndDate) && (
                                                        <p className="text-sm text-gray-500 mt-2">
                                                            {summaryStartDate && `${t('reports.startDate', { lng: printLang })}: ${summaryStartDate}`}
                                                            {summaryStartDate && summaryEndDate && ' — '}
                                                            {summaryEndDate && `${t('reports.endDate', { lng: printLang })}: ${summaryEndDate}`}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Right: Hospital Name */}
                                                <div className="w-1/3 text-right">
                                                    <h2 className="text-xl font-bold text-slate-900">
                                                        {settings?.systemName || t('app.hospitalName', { lng: printLang })}
                                                    </h2>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <td>

                                        {/* Grand Totals Cards */}
                                        {summaryData && (
                                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 print:hidden mb-6">
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.totalPatients')}
                                                        </CardTitle>
                                                        <Users className="h-4 w-4 text-slate-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold">
                                                            {summaryData.grandTotals.patientCount}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.totalBilled')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-slate-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-blue-600">
                                                            {formatCurrency(summaryData.grandTotals.totalBilled)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.totalPaid')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-green-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-green-600">
                                                            {formatCurrency(summaryData.grandTotals.totalPaid)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.outstanding')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-red-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-red-600">
                                                            {formatCurrency(summaryData.grandTotals.outstandingBalance)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        )}

                                        {/* Summary Table */}
                                        {summaryData && (
                                            <Card className="card-border-fix print:shadow-none">
                                                <CardHeader>
                                                    <CardTitle className="flex items-center gap-2">
                                                        <Building className="h-5 w-5" />
                                                        {t('reports.summary.clinicBreakdown')}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    {summaryData.clinics.length === 0 ? (
                                                        <div className="text-center py-8 text-slate-500">
                                                            <FileBarChart className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                                            <p>{t('reports.noData')}</p>
                                                        </div>
                                                    ) : (
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full text-sm">
                                                                <thead>
                                                                    <tr className="border-b bg-slate-50">
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.clinicName')}
                                                                        </th>
                                                                        <th className="text-center p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.patientCount')}
                                                                        </th>
                                                                        <th className="text-right p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.totalBilled')}
                                                                        </th>
                                                                        <th className="text-right p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.totalPaid')}
                                                                        </th>
                                                                        <th className="text-right p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.outstanding')}
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {summaryData.clinics.map((clinic: ClinicSummary) => (
                                                                        <tr key={clinic.clinicId} className="border-b hover:bg-slate-50 transition-colors">
                                                                            <td className="p-3 font-medium text-slate-900">
                                                                                {clinic.clinicName}
                                                                            </td>
                                                                            <td className="p-3 text-center text-slate-700">
                                                                                {clinic.patientCount}
                                                                            </td>
                                                                            <td className="p-3 text-right text-blue-600 font-medium">
                                                                                {formatCurrency(clinic.totalBilled)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-green-600 font-medium">
                                                                                {formatCurrency(clinic.totalPaid)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-red-600 font-medium">
                                                                                {formatCurrency(clinic.outstandingBalance)}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                    {/* Render Grand Total at the bottom of the body so it doesn't repeat per page */}
                                                                    <tr className="border-t-2 bg-slate-100 font-bold">
                                                                        <td className="p-3 text-slate-900">{t('reports.summary.grandTotal')}</td>
                                                                        <td className="p-3 text-center text-slate-900">
                                                                            {summaryData.grandTotals.patientCount}
                                                                        </td>
                                                                        <td className="p-3 text-right text-blue-700">
                                                                            {formatCurrency(summaryData.grandTotals.totalBilled)}
                                                                        </td>
                                                                        <td className="p-3 text-right text-green-700">
                                                                            {formatCurrency(summaryData.grandTotals.totalPaid)}
                                                                        </td>
                                                                        <td className="p-3 text-right text-red-700">
                                                                            {formatCurrency(summaryData.grandTotals.outstandingBalance)}
                                                                        </td>
                                                                    </tr>
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        )}
                                    </td>
                                </tr>
                            </tbody>

                            <tfoot className="hidden print:table-footer-group">
                                <tr>
                                    <td>
                                        {/* This div acts as a spacer for the fixed footer below it, preventing text overlap */}
                                        <div className="h-10"></div>
                                        <div className="page-footer hidden print:flex">
                                            <span>
                                                {t('reports.generatedOn', { lng: printLang })}: {new Date().toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US')} {new Date().toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US')}
                                            </span>
                                            <span className="page-number">{t('reports.page', { lng: printLang, defaultValue: 'Page ' })} </span>
                                            <span>
                                                {t('reports.printedBy', { lng: printLang, defaultValue: 'Printed by: ' })} {user?.username || ''}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}

                {/* Detailed Report Tab */}
                {activeTab === 'detailed' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        {/* Filters */}
                        <Card className="print:hidden">
                            <CardContent className="pt-6">
                                <div className="flex flex-wrap items-end gap-4">
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Building className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.detailed.selectClinic')}
                                        </label>
                                        <select
                                            value={selectedClinicId}
                                            onChange={(e) => setSelectedClinicId(e.target.value ? parseInt(e.target.value) : '')}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none min-w-[200px]"
                                        >
                                            <option value="">{t('reports.detailed.chooseClinic')}</option>
                                            {clinics.map((clinic) => (
                                                <option key={clinic.id} value={clinic.id}>
                                                    {clinic.name}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.startDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={detailedStartDate}
                                            onChange={(e) => setDetailedStartDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.endDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={detailedEndDate}
                                            onChange={(e) => setDetailedEndDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                                        />
                                    </div>
                                    <Button
                                        onClick={generateDetailedReport}
                                        disabled={detailedLoading || !selectedClinicId}
                                        className="gap-2"
                                    >
                                        {detailedLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            <FileText className="h-4 w-4" />
                                        )}
                                        {t('reports.generate')}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>

                        {detailedError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />
                                {detailedError}
                            </div>
                        )}

                        {/* Detailed Report Print/Screen Wrapper */}
                        <table className="w-full print-table">
                            <thead className="hidden print:table-header-group">
                                <tr>
                                    <td>
                                        <div className="mb-6 border-b-2 border-slate-300 pb-4">
                                            <div className="flex justify-between items-center">
                                                {/* Left: Logo */}
                                                <div className="w-1/3 flex justify-start">
                                                    {settings?.headerImageUrl && (
                                                        // eslint-disable-next-line @next/next/no-img-element
                                                        <img
                                                            src={`http://localhost:3000${settings.headerImageUrl}`}
                                                            alt="Hospital Header"
                                                            className="max-h-20 object-contain"
                                                        />
                                                    )}
                                                </div>

                                                {/* Center: Report Name */}
                                                <div className="w-1/3 text-center">
                                                    <h1 className="text-2xl font-bold text-slate-900">
                                                        {t('reports.detailed.printTitle', { lng: printLang })}
                                                    </h1>
                                                    {detailedData && (
                                                        <p className="text-lg font-medium mt-1 text-slate-800">
                                                            {detailedData.clinic.name}
                                                        </p>
                                                    )}
                                                    {(detailedStartDate || detailedEndDate) && (
                                                        <p className="text-sm text-gray-500 mt-2">
                                                            {detailedStartDate && `${t('reports.startDate', { lng: printLang })}: ${detailedStartDate}`}
                                                            {detailedStartDate && detailedEndDate && ' — '}
                                                            {detailedEndDate && `${t('reports.endDate', { lng: printLang })}: ${detailedEndDate}`}
                                                        </p>
                                                    )}
                                                </div>

                                                {/* Right: Hospital Name */}
                                                <div className="w-1/3 text-right">
                                                    <h2 className="text-xl font-bold text-slate-900">
                                                        {settings?.systemName || t('app.hospitalName', { lng: printLang })}
                                                    </h2>
                                                </div>
                                            </div>
                                        </div>
                                    </td>
                                </tr>
                            </thead>

                            <tbody>
                                <tr>
                                    <td>

                                        {/* Totals Cards */}
                                        {detailedData && (
                                            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 print:hidden mb-6">
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.detailed.totalAppointments')}
                                                        </CardTitle>
                                                        <Calendar className="h-4 w-4 text-slate-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold">
                                                            {detailedData.totals.totalAppointments}
                                                        </div>
                                                        {detailedData.totals.cancelledCount > 0 && (
                                                            <p className="text-xs text-red-500">
                                                                {detailedData.totals.cancelledCount} {t('reports.detailed.cancelled')}
                                                            </p>
                                                        )}
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.totalBilled')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-slate-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-blue-600">
                                                            {formatCurrency(detailedData.totals.totalBilled)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.totalPaid')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-green-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-green-600">
                                                            {formatCurrency(detailedData.totals.totalPaid)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                                <Card className="card-border-fix print:shadow-none">
                                                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                                        <CardTitle className="text-sm font-medium text-slate-600">
                                                            {t('reports.summary.outstanding')}
                                                        </CardTitle>
                                                        <DollarSign className="h-4 w-4 text-red-500" />
                                                    </CardHeader>
                                                    <CardContent>
                                                        <div className="text-2xl font-bold text-red-600">
                                                            {formatCurrency(detailedData.totals.outstanding)}
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            </div>
                                        )}

                                        {/* Detailed Table */}
                                        {detailedData && (
                                            <Card className="card-border-fix print:shadow-none">
                                                <CardHeader>
                                                    <CardTitle className="flex items-center gap-2">
                                                        <FileText className="h-5 w-5" />
                                                        {t('reports.detailed.appointmentDetails')} — {detailedData.clinic.name}
                                                    </CardTitle>
                                                </CardHeader>
                                                <CardContent>
                                                    {detailedData.appointments.length === 0 ? (
                                                        <div className="text-center py-8 text-slate-500">
                                                            <FileText className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                                                            <p>{t('reports.noData')}</p>
                                                        </div>
                                                    ) : (
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full text-sm">
                                                                <thead>
                                                                    <tr className="border-b bg-slate-50">
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.reservationNum')}
                                                                        </th>
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.patient')}
                                                                        </th>
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.mrn')}
                                                                        </th>
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.doctor')}
                                                                        </th>
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.services')}
                                                                        </th>
                                                                        <th className="text-right p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.totalBilled')}
                                                                        </th>
                                                                        <th className="text-right p-3 font-semibold text-slate-700">
                                                                            {t('reports.summary.totalPaid')}
                                                                        </th>
                                                                        <th className="text-center p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.status')}
                                                                        </th>
                                                                        <th className="text-center p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.paymentStatus')}
                                                                        </th>
                                                                        <th className="text-left p-3 font-semibold text-slate-700">
                                                                            {t('reports.detailed.date')}
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {detailedData.appointments.map((apt: Reservation) => {
                                                                        const billed = apt.services.reduce((s, svc) => s + Number(svc.price), 0);
                                                                        const paid = apt.invoice ? Number(apt.invoice.paidAmount) : 0;
                                                                        return (
                                                                            <tr key={apt.id} className="border-b hover:bg-slate-50 transition-colors">
                                                                                <td className="p-3 font-mono text-xs text-slate-700">
                                                                                    {apt.reservationNumber}
                                                                                </td>
                                                                                <td className="p-3 text-slate-900">
                                                                                    {apt.patient.firstName} {apt.patient.lastName}
                                                                                    {apt.patient.externalParty && (
                                                                                        <span className="block text-xs text-purple-600">
                                                                                            {apt.patient.externalParty.name} ({apt.patient.externalParty.discountRate}%)
                                                                                        </span>
                                                                                    )}
                                                                                </td>
                                                                                <td className="p-3 text-slate-600 font-mono text-xs">
                                                                                    {apt.patient.mRN}
                                                                                </td>
                                                                                <td className="p-3 text-slate-700">
                                                                                    {apt.doctor.name}
                                                                                </td>
                                                                                <td className="p-3 text-slate-700">
                                                                                    {apt.services.map((s) => s.service.name).join(', ')}
                                                                                </td>
                                                                                <td className="p-3 text-right text-blue-600 font-medium">
                                                                                    {formatCurrency(billed)}
                                                                                </td>
                                                                                <td className="p-3 text-right text-green-600 font-medium">
                                                                                    {formatCurrency(paid)}
                                                                                </td>
                                                                                <td className="p-3 text-center">
                                                                                    <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>
                                                                                        {apt.status}
                                                                                    </span>
                                                                                </td>
                                                                                <td className="p-3 text-center">
                                                                                    {apt.invoice ? (
                                                                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${getPaymentStatusColor(apt.invoice.status)}`}>
                                                                                            {apt.invoice.status}
                                                                                        </span>
                                                                                    ) : (
                                                                                        <span className="text-xs text-slate-400">—</span>
                                                                                    )}
                                                                                </td>
                                                                                <td className="p-3 text-slate-700 whitespace-nowrap">
                                                                                    <div>{formatDate(apt.startTime)}</div>
                                                                                    <div className="text-xs text-slate-500">{formatTime(apt.startTime)}</div>
                                                                                </td>
                                                                            </tr>
                                                                        );
                                                                    })}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    )}
                                                </CardContent>
                                            </Card>
                                        )}
                                    </td>
                                </tr>
                            </tbody>

                            <tfoot className="hidden print:table-footer-group">
                                <tr>
                                    <td>
                                        {/* This div acts as a spacer for the fixed footer below it, preventing text overlap */}
                                        <div className="h-10"></div>
                                        <div className="page-footer hidden print:flex">
                                            <span>
                                                {t('reports.generatedOn', { lng: printLang })}: {new Date().toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US')} {new Date().toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US')}
                                            </span>
                                            <span className="page-number">{t('reports.page', { lng: printLang, defaultValue: 'Page ' })} </span>
                                            <span>
                                                {t('reports.printedBy', { lng: printLang, defaultValue: 'Printed by: ' })} {user?.username || ''}
                                            </span>
                                        </div>
                                    </td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                )}

                {/* Doctor Salary Tab */}
                {activeTab === 'doctorSalary' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        {/* Filters */}
                        <Card className="print:hidden">
                            <CardContent className="pt-6">
                                <div className="flex flex-wrap items-end gap-4">
                                    {/* Searchable Doctor Dropdown (reused) */}
                                    <div className="flex flex-col gap-1.5 min-w-[300px] relative">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Stethoscope className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.doctorSalary.selectDoctor')}
                                        </label>
                                        <div className="relative searchable-dropdown">
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={isDropdownOpen}
                                                className="w-full justify-between font-normal text-left"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setIsDropdownOpen(!isDropdownOpen);
                                                }}
                                            >
                                                {selectedDoctorObj ? selectedDoctorObj.name : t('reports.doctorSalary.chooseDoctor')}
                                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>

                                            {isDropdownOpen && (
                                                <div className="absolute top-full mt-1 w-full bg-white border rounded-md shadow-lg z-50">
                                                    <div className="p-2 border-b">
                                                        <div className="flex items-center relative">
                                                            <input
                                                                type="text"
                                                                placeholder={t('common.search', { defaultValue: 'Search...' })}
                                                                className="w-full pl-8 pr-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                value={searchQuery}
                                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                            {isSearching && (
                                                                <Loader2 className="h-4 w-4 absolute left-2 top-2.5 animate-spin text-slate-400" />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="max-h-60 overflow-y-auto">
                                                        {doctors.length === 0 ? (
                                                            <div className="p-3 text-sm text-slate-500 text-center">
                                                                {t('admin.doctors.noDoctors', { defaultValue: 'No doctors found' })}
                                                            </div>
                                                        ) : (
                                                            doctors.map((doctor) => (
                                                                <div
                                                                    key={doctor.id}
                                                                    className={`p-3 text-sm cursor-pointer hover:bg-slate-100 flex justify-between items-center ${selectedDoctor === doctor.id ? 'bg-blue-50 text-blue-700 font-medium' : ''}`}
                                                                    onClick={() => {
                                                                        setSelectedDoctor(doctor.id);
                                                                        setSelectedDoctorObj(doctor);
                                                                        setSearchQuery('');
                                                                        setIsDropdownOpen(false);
                                                                    }}
                                                                >
                                                                    <span>{doctor.name}</span>
                                                                    <span className="text-xs text-slate-500">
                                                                        {doctor.specialization || ''}
                                                                        {doctor.clinic?.name ? ` - ${doctor.clinic.name}` : ''}
                                                                    </span>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.startDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={drSalStartDate}
                                            onChange={(e) => setDrSalStartDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.endDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={drSalEndDate}
                                            onChange={(e) => setDrSalEndDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <Button
                                        onClick={generateDoctorSalaryReport}
                                        disabled={drSalLoading || !selectedDoctor}
                                        className="h-[38px] bg-blue-600 hover:bg-blue-700"
                                    >
                                        {drSalLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            t('reports.generate')
                                        )}
                                    </Button>
                                </div>
                                {drSalError && (
                                    <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-md text-sm flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        {drSalError}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Generated Salary Report */}
                        {drSalData && (
                            <table className="print-table bg-white w-full border border-slate-200 print:border-none">
                                {/* Print Header */}
                                <thead className="hidden print:table-header-group">
                                    <tr>
                                        <td colSpan={5}>
                                            <div className="mb-6 border-b-2 border-slate-300 pb-4">
                                                <div className="flex justify-between items-center">
                                                    {/* Left: Logo */}
                                                    <div className="w-1/3 flex justify-start">
                                                        {settings?.headerImageUrl && (
                                                            <img
                                                                src={`http://localhost:3000${settings.headerImageUrl}`}
                                                                alt="Hospital Header"
                                                                className="max-h-20 object-contain"
                                                            />
                                                        )}
                                                    </div>
                                                    {/* Center: Report Title + Doctor + Date Range */}
                                                    <div className="w-1/3 text-center">
                                                        <h1 className="text-2xl font-bold text-slate-900">
                                                            {t('reports.doctorSalary.printTitle', { lng: printLang })}
                                                        </h1>
                                                        <p className="text-lg font-medium text-slate-700 mt-1">
                                                            {drSalData.doctor.name}
                                                        </p>
                                                        {(drSalStartDate || drSalEndDate) && (
                                                            <p className="text-sm text-slate-500 mt-1">
                                                                {drSalStartDate ? formatDate(drSalStartDate) : ''}
                                                                {drSalStartDate && drSalEndDate ? ' — ' : ''}
                                                                {drSalEndDate ? formatDate(drSalEndDate) : ''}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {/* Right: Hospital Name */}
                                                    <div className="w-1/3 text-right">
                                                        <h2 className="text-xl font-bold text-slate-900">
                                                            {settings?.systemName || t('app.hospitalName', { lng: printLang })}
                                                        </h2>
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </thead>

                                <tbody>
                                    <tr>
                                        <td colSpan={4}>
                                            {/* Screen header (hidden on print) */}
                                            <Card className="card-border-fix my-4 print:hidden">
                                                <CardHeader className="pb-2">
                                                    <CardTitle className="flex justify-between items-center text-lg">
                                                        <span>{t('reports.doctorSalary.printTitle')} — {drSalData.doctor.name}</span>
                                                        {(drSalStartDate || drSalEndDate) && (
                                                            <span className="text-sm font-normal text-slate-500">
                                                                {drSalStartDate ? formatDate(drSalStartDate) : ''}
                                                                {drSalStartDate && drSalEndDate ? ' – ' : ''}
                                                                {drSalEndDate ? formatDate(drSalEndDate) : ''}
                                                            </span>
                                                        )}
                                                    </CardTitle>
                                                </CardHeader>
                                            </Card>

                                            {!drSalData.rows.length ? (
                                                <div className="text-center py-12 border rounded-lg bg-slate-50 print:bg-white print:border-none my-4">
                                                    <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-3" />
                                                    <h3 className="text-lg font-medium text-slate-900">{t('reports.noData')}</h3>
                                                </div>
                                            ) : (
                                                <div className="overflow-x-auto">
                                                    <table className="w-full text-sm border-collapse">
                                                        <thead>
                                                            <tr className="border border-slate-300 bg-slate-50 print:bg-slate-100">
                                                                <th className="p-3 font-semibold text-slate-700 text-center border border-slate-300">
                                                                    {t('reports.doctorSalary.date')}
                                                                </th>
                                                                <th className="p-3 font-semibold text-slate-700 text-center border border-slate-300">
                                                                    {t('reports.doctorSalary.service')}
                                                                </th>
                                                                <th className="p-3 font-semibold text-slate-700 text-center border border-slate-300">
                                                                    {t('reports.doctorSalary.count')}
                                                                </th>
                                                                <th className="p-3 font-semibold text-slate-700 text-center border border-slate-300">
                                                                    {t('reports.doctorSalary.totalAmount')}
                                                                </th>
                                                                <th className="p-3 font-semibold text-slate-700 text-center border border-slate-300">
                                                                    {t('reports.doctorSalary.dueAmount')}
                                                                </th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {(() => {
                                                                const rows = drSalData.rows;
                                                                return rows.map((row, idx) => {
                                                                    const isFirstOfDate = idx === 0 || rows[idx - 1].date !== row.date;
                                                                    const dateRowCount = isFirstOfDate
                                                                        ? rows.filter(r => r.date === row.date).length
                                                                        : 0;
                                                                    return (
                                                                        <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50 print:hover:bg-transparent">
                                                                            {isFirstOfDate && (
                                                                                <td
                                                                                    rowSpan={dateRowCount}
                                                                                    className="p-3 font-medium text-slate-700 border border-slate-300 align-top bg-slate-50 print:bg-transparent"
                                                                                >
                                                                                    {formatDate(row.date)}
                                                                                </td>
                                                                            )}
                                                                            <td className="p-3 text-slate-700 border border-slate-300">
                                                                                {row.serviceName}
                                                                            </td>
                                                                            <td className="p-3 text-center text-slate-700 border border-slate-300">
                                                                                {row.count}
                                                                            </td>
                                                                            <td className="p-3 text-center text-slate-700 border border-slate-300">
                                                                                {row.totalAmount.toLocaleString()}
                                                                            </td>
                                                                            <td className="p-3 text-center text-slate-700 border border-slate-300">
                                                                                {row.dueAmount.toLocaleString()}
                                                                            </td>
                                                                        </tr>
                                                                    );
                                                                });
                                                            })()}
                                                        </tbody>
                                                        <tfoot>
                                                            <tr className="border border-slate-300 bg-slate-100 font-bold">
                                                                <td className="p-3 text-slate-900 border border-slate-300 text-center" colSpan={3}>
                                                                    {t('reports.summary.grandTotal')}
                                                                </td>
                                                                <td className="p-3 text-center text-slate-900 border border-slate-300">
                                                                    {drSalData.grandTotals.totalAmount.toLocaleString()}
                                                                </td>
                                                                <td className="p-3 text-center text-slate-900 border border-slate-300">
                                                                    {drSalData.grandTotals.dueAmount.toLocaleString()}
                                                                </td>
                                                            </tr>
                                                        </tfoot>
                                                    </table>
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                </tbody>

                                {/* Print Footer */}
                                <tfoot className="hidden print:table-footer-group">
                                    <tr>
                                        <td colSpan={4}>
                                            <div className="h-10"></div>
                                            <div className="page-footer hidden print:flex">
                                                <span>
                                                    {t('reports.generatedOn', { lng: printLang })}: {new Date().toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US')} {new Date().toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US')}
                                                </span>
                                                <span className="page-number">{t('reports.page', { lng: printLang, defaultValue: 'Page ' })} </span>
                                                <span>
                                                    {t('reports.printedBy', { lng: printLang, defaultValue: 'Printed by: ' })} {user?.username || ''}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        )}
                    </div>
                )}

                {/* Doctor Revenue Tab */}
                {activeTab === 'doctorRevenue' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        {/* Filters */}
                        <Card className="print:hidden">
                            <CardContent className="pt-6">
                                <div className="flex flex-wrap items-end gap-4">
                                    {/* Searchable Doctor Dropdown */}
                                    <div className="flex flex-col gap-1.5 min-w-[300px] relative">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Stethoscope className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.doctorRevenue.selectDoctor')}
                                        </label>
                                        <div className="relative searchable-dropdown">
                                            <Button
                                                variant="outline"
                                                role="combobox"
                                                aria-expanded={isDropdownOpen}
                                                className="w-full justify-between font-normal text-left"
                                                onClick={(e) => {
                                                    e.preventDefault();
                                                    setIsDropdownOpen(!isDropdownOpen);
                                                }}
                                            >
                                                {selectedDoctorObj ? selectedDoctorObj.name : t('reports.doctorRevenue.chooseDoctor')}
                                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                            </Button>

                                            {isDropdownOpen && (
                                                <div className="absolute top-full mt-1 w-full bg-white border rounded-md shadow-lg z-50">
                                                    <div className="p-2 border-b">
                                                        <div className="flex items-center relative">
                                                            <input
                                                                type="text"
                                                                placeholder={t('common.search', { defaultValue: 'Search...' })}
                                                                className="w-full pl-8 pr-4 py-2 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                                value={searchQuery}
                                                                onChange={(e) => setSearchQuery(e.target.value)}
                                                                onClick={(e) => e.stopPropagation()}
                                                            />
                                                            {isSearching && (
                                                                <Loader2 className="h-4 w-4 absolute left-2 top-2.5 animate-spin text-slate-400" />
                                                            )}
                                                        </div>
                                                    </div>
                                                    <div className="max-h-60 overflow-y-auto">
                                                        {doctors.length === 0 ? (
                                                            <div className="p-3 text-sm text-slate-500 text-center">
                                                                {t('admin.doctors.noDoctors', { defaultValue: 'No doctors found' })}
                                                            </div>
                                                        ) : (
                                                            doctors.map((doctor) => (
                                                                <div
                                                                    key={doctor.id}
                                                                    className={`p-3 text-sm cursor-pointer hover:bg-slate-100 flex justify-between items-center ${selectedDoctor === doctor.id ? 'bg-blue-50 text-blue-700 font-medium' : ''}`}
                                                                    onClick={() => {
                                                                        setSelectedDoctor(doctor.id);
                                                                        setSelectedDoctorObj(doctor);
                                                                        setSearchQuery('');
                                                                        setIsDropdownOpen(false);
                                                                    }}
                                                                >
                                                                    <span>{doctor.name}</span>
                                                                    <span className="text-xs text-slate-500">
                                                                        {doctor.specialization || ''}
                                                                        {doctor.clinic?.name ? ` - ${doctor.clinic.name}` : ''}
                                                                    </span>
                                                                </div>
                                                            ))
                                                        )}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.startDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={drRevStartDate}
                                            onChange={(e) => setDrRevStartDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1.5">
                                        <label className="text-sm font-medium text-slate-700">
                                            <Calendar className="h-3.5 w-3.5 inline mr-1" />
                                            {t('reports.endDate')}
                                        </label>
                                        <input
                                            type="date"
                                            value={drRevEndDate}
                                            onChange={(e) => setDrRevEndDate(e.target.value)}
                                            className="border rounded-md px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                        />
                                    </div>
                                    <Button
                                        onClick={generateDoctorRevenueReport}
                                        disabled={drRevLoading || !selectedDoctor}
                                        className="h-[38px] bg-blue-600 hover:bg-blue-700"
                                    >
                                        {drRevLoading ? (
                                            <Loader2 className="h-4 w-4 animate-spin" />
                                        ) : (
                                            t('reports.generate')
                                        )}
                                    </Button>
                                </div>
                                {drRevError && (
                                    <div className="mt-4 p-3 bg-red-50 text-red-600 rounded-md text-sm flex items-center gap-2">
                                        <AlertCircle className="h-4 w-4" />
                                        {drRevError}
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Generated Report Content */}
                        {drRevData && (
                            <table className="print-table bg-white w-full border border-slate-200 print:border-none">
                                <thead className="hidden print:table-header-group">
                                    <tr>
                                        <td>
                                            <div className="flex flex-col items-center justify-center gap-4 mb-8">
                                                {settings?.hospitalLogo && (
                                                    <img
                                                        src={settings.hospitalLogo}
                                                        alt="Hospital Logo"
                                                        className="h-24 w-auto object-contain"
                                                    />
                                                )}
                                                <div className="text-center space-y-1">
                                                    <h1 className="text-2xl font-bold text-slate-900 border-b-2 border-slate-900 pb-2">
                                                        {settings?.systemName || t('app.name')}
                                                    </h1>
                                                    <h2 className="text-xl font-bold text-slate-800">
                                                        {t('reports.doctorRevenue.printTitle')}
                                                    </h2>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center bg-slate-100 p-4 rounded-lg mb-6 border border-slate-200">
                                                <div className="space-y-1">
                                                    <p className="text-sm text-slate-600">{t('admin.doctors.name', { defaultValue: 'Doctor Name' })}: <span className="font-semibold text-slate-900">{drRevData.doctor.name}</span></p>
                                                    <p className="text-sm text-slate-600">{t('admin.doctors.specialization', { defaultValue: 'Specialization' })}: <span className="font-semibold text-slate-900">{drRevData.doctor.specialization || '-'}</span></p>
                                                    <p className="text-sm text-slate-600">{t('reports.detailed.clinicName', { defaultValue: 'Clinic Name' })}: <span className="font-semibold text-slate-900">{drRevData.doctor.clinic?.name || '-'}</span></p>
                                                </div>
                                                <div className="text-right space-y-1">
                                                    <p className="text-sm text-slate-600">{t('reports.startDate')}: <span className="font-semibold text-slate-900">{drRevStartDate ? formatDate(drRevStartDate) : '-'}</span></p>
                                                    <p className="text-sm text-slate-600">{t('reports.endDate')}: <span className="font-semibold text-slate-900">{drRevEndDate ? formatDate(drRevEndDate) : '-'}</span></p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                </thead>
                                <tbody>
                                    <tr>
                                        <td>
                                            {!drRevData.dailyData.length ? (
                                                <div className="text-center py-12 border rounded-lg bg-slate-50 print:bg-white print:border-none my-4">
                                                    <AlertCircle className="h-8 w-8 text-slate-400 mx-auto mb-3" />
                                                    <h3 className="text-lg font-medium text-slate-900">{t('reports.noData')}</h3>
                                                </div>
                                            ) : (
                                                <Card className="card-border-fix my-4">
                                                    <CardHeader className="print:hidden pb-2">
                                                        <CardTitle className="flex justify-between items-center text-lg">
                                                            <span>{t('reports.doctorRevenue.printTitle')} - {drRevData.doctor.name}</span>
                                                        </CardTitle>
                                                    </CardHeader>
                                                    <CardContent className="print:p-0">
                                                        <div className="overflow-x-auto">
                                                            <table className="w-full text-sm">
                                                                <thead>
                                                                    <tr className="border-b bg-slate-50 border-slate-200 print:bg-slate-100">
                                                                        <th className="p-3 font-semibold text-slate-700 text-left w-1/4">
                                                                            {t('reports.doctorRevenue.date')}
                                                                        </th>
                                                                        <th className="p-3 font-semibold text-slate-700 text-center w-1/4">
                                                                            {t('reports.doctorRevenue.bookedTickets')}
                                                                        </th>
                                                                        <th className="p-3 font-semibold text-slate-700 text-right w-1/4">
                                                                            {t('reports.doctorRevenue.totalRevenue')}
                                                                        </th>
                                                                        <th className="p-3 font-semibold text-slate-700 text-right w-1/4 bg-blue-50/50 print:bg-transparent text-blue-900">
                                                                            {t('reports.doctorRevenue.doctorAmount')}
                                                                        </th>
                                                                    </tr>
                                                                </thead>
                                                                <tbody className="divide-y divide-slate-100 border-b border-slate-200">
                                                                    {drRevData.dailyData.map((row) => (
                                                                        <tr key={row.date} className="hover:bg-slate-50/50 transition-colors">
                                                                            <td className="p-3 text-slate-700 font-medium">
                                                                                {formatDate(row.date)}
                                                                            </td>
                                                                            <td className="p-3 text-center text-slate-600">
                                                                                {row.bookedTickets}
                                                                            </td>
                                                                            <td className="p-3 text-right text-slate-600 font-medium">
                                                                                {formatCurrency(row.totalRevenue)}
                                                                            </td>
                                                                            <td className="p-3 text-right text-blue-700 font-bold bg-blue-50/30 print:bg-transparent">
                                                                                {formatCurrency(row.doctorAmount)}
                                                                            </td>
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                                <tfoot className="border-b-2 border-slate-800 bg-slate-50 print:bg-slate-100">
                                                                    <tr>
                                                                        <td className="p-4 text-left font-bold text-slate-900 text-base">
                                                                            {t('reports.summary.grandTotal')}
                                                                        </td>
                                                                        <td className="p-4 text-center font-bold text-slate-900 text-base">
                                                                            {drRevData.grandTotals.bookedTickets}
                                                                        </td>
                                                                        <td className="p-4 text-right font-bold text-slate-900 text-base">
                                                                            {formatCurrency(drRevData.grandTotals.totalRevenue)}
                                                                        </td>
                                                                        <td className="p-4 text-right font-bold text-blue-800 text-base bg-blue-100/30 print:bg-transparent">
                                                                            {formatCurrency(drRevData.grandTotals.doctorAmount)}
                                                                        </td>
                                                                    </tr>
                                                                </tfoot>
                                                            </table>
                                                        </div>
                                                    </CardContent>
                                                </Card>
                                            )}
                                        </td>
                                    </tr>
                                </tbody>

                                <tfoot className="hidden print:table-footer-group">
                                    <tr>
                                        <td>
                                            <div className="h-10"></div>
                                            <div className="page-footer hidden print:flex">
                                                <span>
                                                    {t('reports.generatedOn', { lng: printLang })}: {new Date().toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US')} {new Date().toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US')}
                                                </span>
                                                <span className="page-number">{t('reports.page', { lng: printLang, defaultValue: 'Page ' })} </span>
                                                <span>
                                                    {t('reports.printedBy', { lng: printLang, defaultValue: 'Printed by: ' })} {user?.username || ''}
                                                </span>
                                            </div>
                                        </td>
                                    </tr>
                                </tfoot>
                            </table>
                        )}
                    </div>
                )}

                {/* Receptionist Tab */}
                {activeTab === 'receptionist' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        <ReceptionistReports />
                    </div>
                )}

                {/* External Party Tab */}
                {activeTab === 'externalParty' && (
                    <div className="space-y-6 print:space-y-0 print:m-0">
                        <ExternalPartyReports />
                    </div>
                )}
            </div>
        </>
    );
}
