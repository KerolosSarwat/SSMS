import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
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
import PrintableLayout from '@/components/PrintableLayout';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function Reports() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    // Summary report state
    const [summaryStartDate, setSummaryStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [summaryEndDate, setSummaryEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [summaryData, setSummaryData] = useState<SummaryReportResponse | null>(null);
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [summaryError, setSummaryError] = useState('');

    // Detailed report state
    const [clinics, setClinics] = useState<{ id: number; name: string }[]>([]);
    const [selectedClinicId, setSelectedClinicId] = useState<number | ''>('');
    const [detailedStartDate, setDetailedStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [detailedEndDate, setDetailedEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [detailedData, setDetailedData] = useState<DetailedReportResponse | null>(null);
    const [detailedLoading, setDetailedLoading] = useState(false);
    const [detailedError, setDetailedError] = useState('');

    // Doctor revenue report state
    const [drRevStartDate, setDrRevStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [drRevEndDate, setDrRevEndDate] = useState(new Date().toISOString().split('T')[0]);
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
    const [drSalStartDate, setDrSalStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [drSalEndDate, setDrSalEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [drSalData, setDrSalData] = useState<DoctorSalaryResponse | null>(null);
    const [drSalLoading, setDrSalLoading] = useState(false);
    const [drSalError, setDrSalError] = useState('');

    // Print refs
    const printSummaryRef = useRef<HTMLDivElement>(null);
    const printDetailedRef = useRef<HTMLDivElement>(null);
    const printDrRevRef = useRef<HTMLDivElement>(null);
    const printDrSalRef = useRef<HTMLDivElement>(null);

    const handlePrintSummary = useReactToPrint({ contentRef: printSummaryRef });
    const handlePrintDetailed = useReactToPrint({ contentRef: printDetailedRef });
    const handlePrintDrRev = useReactToPrint({ contentRef: printDrRevRef });
    const handlePrintDrSal = useReactToPrint({ contentRef: printDrSalRef });

    // Active tab (controls which date range to show in header)
    const [activeTab, setActiveTab] = useState('summary');

    useEffect(() => {
        loadClinics();
        loadInitialDoctors();
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            if (activeTab === 'doctorRevenue' || activeTab === 'doctorSalary') {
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

    const formatCurrency = (amount: number) => `EGP ${amount.toFixed(2)}`;

    const formatDate = (dateString: string) => new Date(dateString).toLocaleDateString();

    const formatTime = (dateString: string) =>
        new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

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

    // Searchable doctor dropdown (shared between revenue & salary tabs)
    const DoctorDropdown = () => (
        <div className="relative searchable-dropdown">
            <button
                type="button"
                className="flex items-center justify-between gap-2 border rounded-lg px-3 py-2 text-sm bg-white min-w-[220px] w-full hover:bg-slate-50 focus:ring-2 focus:ring-blue-500 focus:outline-none transition"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            >
                <span className={selectedDoctorObj ? 'text-slate-800 font-medium' : 'text-slate-400'}>
                    {selectedDoctorObj ? selectedDoctorObj.name : t('reports.doctorRevenue.chooseDoctor')}
                </span>
                <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
            {isDropdownOpen && (
                <div className="absolute top-full mt-1 w-full min-w-[260px] bg-white border rounded-xl shadow-xl z-50">
                    <div className="p-2 border-b">
                        <div className="flex items-center relative">
                            <input
                                type="text"
                                placeholder={t('common.search', { defaultValue: 'Search...' })}
                                className="w-full pl-8 pr-4 py-2 text-sm border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                onClick={(e) => e.stopPropagation()}
                                autoFocus
                            />
                            {isSearching
                                ? <Loader2 className="h-4 w-4 absolute left-2 top-2.5 animate-spin text-slate-400" />
                                : <Stethoscope className="h-4 w-4 absolute left-2 top-2.5 text-slate-300" />
                            }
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
                                    className={`p-3 text-sm cursor-pointer hover:bg-slate-50 flex justify-between items-center transition ${selectedDoctor === doctor.id ? 'bg-blue-50 text-blue-700 font-medium' : ''}`}
                                    onClick={() => {
                                        setSelectedDoctor(doctor.id);
                                        setSelectedDoctorObj(doctor);
                                        setSearchQuery('');
                                        setIsDropdownOpen(false);
                                    }}
                                >
                                    <span>{doctor.name}</span>
                                    <span className="text-xs text-slate-400">
                                        {doctor.specialization || ''}
                                        {doctor.clinic?.name ? ` · ${doctor.clinic.name}` : ''}
                                    </span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            )}
        </div>
    );

    return (
        <div className="space-y-6 flex relative print:block print:m-0 print:p-0">
            <div className="flex-1 space-y-6">

                {/* ── Page Header ── */}
                <div className="flex justify-between items-end print:hidden">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">{t('reports.title')}</h1>
                        <p className="text-slate-500 mt-1">{t('reports.subtitle')}</p>
                    </div>
                </div>

                {/* ── Tabs ── */}
                <Tabs defaultValue="summary" onValueChange={setActiveTab} className="w-full">
                    <TabsList className="grid w-full grid-cols-6 h-12">
                        <TabsTrigger value="summary" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <FileBarChart className="h-4 w-4" />{t('reports.tabs.summary')}
                        </TabsTrigger>
                        <TabsTrigger value="detailed" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <FileText className="h-4 w-4" />{t('reports.tabs.detailed')}
                        </TabsTrigger>
                        <TabsTrigger value="doctorRevenue" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <Stethoscope className="h-4 w-4" />{t('reports.tabs.doctorRevenue')}
                        </TabsTrigger>
                        <TabsTrigger value="doctorSalary" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <DollarSign className="h-4 w-4" />{t('reports.doctorSalary.tabLabel')}
                        </TabsTrigger>
                        <TabsTrigger value="receptionist" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <Users className="h-4 w-4" />{t('admin.reports.header', { defaultValue: 'Receptionist' })}
                        </TabsTrigger>
                        <TabsTrigger value="externalParty" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full flex items-center gap-1.5">
                            <Building2 className="h-4 w-4" />{t('externalPartyReport.header', { defaultValue: 'External Party' })}
                        </TabsTrigger>
                    </TabsList>

                    {/* ══════════════════════════════════════════
                        TAB 1 — Summary Report
                    ══════════════════════════════════════════ */}
                    <TabsContent value="summary" className="mt-6 space-y-6">

                        {/* Filter bar */}
                        <div className="flex justify-between items-center">
                            <div />
                            <div className="flex gap-3 items-center flex-wrap">
                                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={summaryStartDate} onChange={e => setSummaryStartDate(e.target.value)} />
                                    <span className="text-slate-300">–</span>
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={summaryEndDate} onChange={e => setSummaryEndDate(e.target.value)} />
                                </div>
                                <button
                                    onClick={generateSummaryReport}
                                    disabled={summaryLoading}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                                >
                                    {summaryLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileBarChart className="h-4 w-4" />}
                                    {t('reports.generate')}
                                </button>
                                {summaryData && (
                                    <button
                                        onClick={() => handlePrintSummary()}
                                        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
                                    >
                                        <Printer className="h-4 w-4" /> {t('common.print')}
                                    </button>
                                )}
                            </div>
                        </div>

                        {summaryError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />{summaryError}
                            </div>
                        )}

                        {/* Stat cards */}
                        {summaryData && (
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Card className="bg-white border shadow-sm">
                                    <CardContent className="p-6">
                                        <p className="text-sm text-slate-500 font-medium">{t('reports.summary.totalPatients')}</p>
                                        <h3 className="text-3xl font-bold mt-1 text-slate-800">{summaryData.grandTotals.patientCount}</h3>
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-blue-100">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.totalBilled')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(summaryData.grandTotals.totalBilled)}</h3>
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.totalPaid')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(summaryData.grandTotals.totalPaid)}</h3>
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-none">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.outstanding')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(summaryData.grandTotals.outstandingBalance)}</h3>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Summary table */}
                        {summaryData && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between print:hidden">
                                    <div>
                                        <CardTitle className="flex items-center gap-2">
                                            <Building className="h-5 w-5" />{t('reports.summary.clinicBreakdown')}
                                        </CardTitle>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div ref={printSummaryRef} className="print:block">
                                        <PrintableLayout
                                            title={t('reports.summary.printTitle', { lng: printLang })}
                                            subtitle={(summaryStartDate || summaryEndDate) ? `${summaryStartDate} → ${summaryEndDate}` : undefined}
                                            printedBy={user?.username}
                                            showInUI={false}
                                        >
                                            <div className="overflow-x-auto">
                                                <table className="w-full text-sm text-left">
                                                    <thead>
                                                        <tr className="border-b bg-slate-50">
                                                            <th className="p-3 font-semibold text-slate-600">{t('reports.summary.clinicName')}</th>
                                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('reports.summary.patientCount')}</th>
                                                            <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.totalBilled')}</th>
                                                            <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.totalPaid')}</th>
                                                            <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.outstanding')}</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {summaryData.clinics.length === 0 ? (
                                                            <tr><td colSpan={5} className="p-8 text-center text-slate-500">{t('reports.noData')}</td></tr>
                                                        ) : (
                                                            summaryData.clinics.map((clinic: ClinicSummary) => (
                                                                <tr key={clinic.clinicId} className="border-b hover:bg-slate-50 transition-colors">
                                                                    <td className="p-3 font-medium text-slate-900">{clinic.clinicName}</td>
                                                                    <td className="p-3 text-center text-slate-700">{clinic.patientCount}</td>
                                                                    <td className="p-3 text-right text-blue-600 font-medium">{formatCurrency(clinic.totalBilled)}</td>
                                                                    <td className="p-3 text-right text-green-600 font-medium">{formatCurrency(clinic.totalPaid)}</td>
                                                                    <td className="p-3 text-right text-red-600 font-medium">{formatCurrency(clinic.outstandingBalance)}</td>
                                                                </tr>
                                                            ))
                                                        )}
                                                        <tr className="border-t-2 bg-slate-100 font-bold">
                                                            <td className="p-3 text-slate-900">{t('reports.summary.grandTotal')}</td>
                                                            <td className="p-3 text-center text-slate-900">{summaryData.grandTotals.patientCount}</td>
                                                            <td className="p-3 text-right text-blue-700">{formatCurrency(summaryData.grandTotals.totalBilled)}</td>
                                                            <td className="p-3 text-right text-green-700">{formatCurrency(summaryData.grandTotals.totalPaid)}</td>
                                                            <td className="p-3 text-right text-red-700">{formatCurrency(summaryData.grandTotals.outstandingBalance)}</td>
                                                        </tr>
                                                    </tbody>
                                                </table>
                                            </div>
                                        </PrintableLayout>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* ══════════════════════════════════════════
                        TAB 2 — Detailed Report
                    ══════════════════════════════════════════ */}
                    <TabsContent value="detailed" className="mt-6 space-y-6">

                        {/* Filter bar */}
                        <div className="flex justify-between items-center flex-wrap gap-3">
                            <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                                <Building className="h-4 w-4 text-slate-400" />
                                <select
                                    value={selectedClinicId}
                                    onChange={(e) => setSelectedClinicId(e.target.value ? parseInt(e.target.value) : '')}
                                    className="border-0 text-sm focus:ring-0 p-0 outline-none bg-transparent min-w-[160px]"
                                >
                                    <option value="">{t('reports.detailed.chooseClinic')}</option>
                                    {clinics.map((clinic) => (
                                        <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex gap-3 items-center flex-wrap">
                                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={detailedStartDate} onChange={e => setDetailedStartDate(e.target.value)} />
                                    <span className="text-slate-300">–</span>
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={detailedEndDate} onChange={e => setDetailedEndDate(e.target.value)} />
                                </div>
                                <button
                                    onClick={generateDetailedReport}
                                    disabled={detailedLoading || !selectedClinicId}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                                >
                                    {detailedLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                                    {t('reports.generate')}
                                </button>
                                {detailedData && (
                                    <button
                                        onClick={() => handlePrintDetailed()}
                                        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
                                    >
                                        <Printer className="h-4 w-4" /> {t('common.print')}
                                    </button>
                                )}
                            </div>
                        </div>

                        {detailedError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />{detailedError}
                            </div>
                        )}

                        {/* Stat cards */}
                        {detailedData && (
                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                <Card className="bg-white border shadow-sm">
                                    <CardContent className="p-6">
                                        <p className="text-sm text-slate-500 font-medium">{t('reports.detailed.totalAppointments')}</p>
                                        <h3 className="text-3xl font-bold mt-1 text-slate-800">{detailedData.totals.totalAppointments}</h3>
                                        {detailedData.totals.cancelledCount > 0 && (
                                            <p className="text-xs text-red-500 mt-1">{detailedData.totals.cancelledCount} {t('reports.detailed.cancelled')}</p>
                                        )}
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-blue-100">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.totalBilled')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(detailedData.totals.totalBilled)}</h3>
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.totalPaid')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(detailedData.totals.totalPaid)}</h3>
                                    </CardContent>
                                </Card>
                                <Card className="bg-gradient-to-br from-red-500 to-red-600 text-white border-none">
                                    <CardContent className="p-6">
                                        <p className="opacity-80 text-sm font-medium">{t('reports.summary.outstanding')}</p>
                                        <h3 className="text-3xl font-bold mt-1">{formatCurrency(detailedData.totals.outstanding)}</h3>
                                    </CardContent>
                                </Card>
                            </div>
                        )}

                        {/* Detailed table */}
                        {detailedData && (
                            <Card>
                                <CardHeader className="flex flex-row items-center justify-between print:hidden">
                                    <CardTitle className="flex items-center gap-2">
                                        <FileText className="h-5 w-5" />
                                        {t('reports.detailed.appointmentDetails')} — {detailedData.clinic.name}
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <div ref={printDetailedRef} className="print:block">
                                        <PrintableLayout
                                            title={t('reports.detailed.printTitle', { lng: printLang })}
                                            subtitle={detailedData.clinic.name}
                                            printedBy={user?.username}
                                            showInUI={false}
                                        >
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
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.reservationNum')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.patient')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.mrn')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.doctor')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.services')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.totalBilled')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.summary.totalPaid')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-center">{t('reports.detailed.status')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-center">{t('reports.detailed.paymentStatus')}</th>
                                                                <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.detailed.date')}</th>
                                                            </tr>
                                                        </thead>
                                                        <tbody>
                                                            {detailedData.appointments.map((apt: Reservation) => {
                                                                const billed = apt.services.reduce((s, svc) => s + Number(svc.price), 0);
                                                                const paid = apt.invoice ? Number(apt.invoice.paidAmount) : 0;
                                                                return (
                                                                    <tr key={apt.id} className="border-b hover:bg-slate-50 transition-colors">
                                                                        <td className="p-3 font-mono text-xs text-slate-700">{apt.reservationNumber}</td>
                                                                        <td className="p-3 text-slate-900">
                                                                            {apt.patient.firstName} {apt.patient.lastName}
                                                                            {apt.patient.externalParty && (
                                                                                <span className="block text-xs text-purple-600">
                                                                                    {apt.patient.externalParty.name} ({apt.patient.externalParty.discountRate}%)
                                                                                </span>
                                                                            )}
                                                                        </td>
                                                                        <td className="p-3 text-slate-600 font-mono text-xs">{apt.patient.mRN}</td>
                                                                        <td className="p-3 text-slate-700">{apt.doctor.name}</td>
                                                                        <td className="p-3 text-slate-700">{apt.services.map((s) => s.service.name).join(', ')}</td>
                                                                        <td className="p-3 text-right text-blue-600 font-medium">{formatCurrency(billed)}</td>
                                                                        <td className="p-3 text-right text-green-600 font-medium">{formatCurrency(paid)}</td>
                                                                        <td className="p-3 text-center">
                                                                            <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(apt.status)}`}>{apt.status}</span>
                                                                        </td>
                                                                        <td className="p-3 text-center">
                                                                            {apt.invoice ? (
                                                                                <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${getPaymentStatusColor(apt.invoice.status)}`}>{apt.invoice.status}</span>
                                                                            ) : <span className="text-xs text-slate-400">—</span>}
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
                                        </PrintableLayout>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>

                    {/* ══════════════════════════════════════════
                        TAB 3 — Doctor Revenue
                    ══════════════════════════════════════════ */}
                    <TabsContent value="doctorRevenue" className="mt-6 space-y-6">

                        {/* Filter bar */}
                        <div className="flex justify-between items-center flex-wrap gap-3">
                            <DoctorDropdown />
                            <div className="flex gap-3 items-center flex-wrap">
                                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={drRevStartDate} onChange={e => setDrRevStartDate(e.target.value)} />
                                    <span className="text-slate-300">–</span>
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={drRevEndDate} onChange={e => setDrRevEndDate(e.target.value)} />
                                </div>
                                <button
                                    onClick={generateDoctorRevenueReport}
                                    disabled={drRevLoading || !selectedDoctor}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                                >
                                    {drRevLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Stethoscope className="h-4 w-4" />}
                                    {t('reports.generate')}
                                </button>
                                {drRevData && (
                                    <button
                                        onClick={() => handlePrintDrRev()}
                                        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
                                    >
                                        <Printer className="h-4 w-4" /> {t('common.print')}
                                    </button>
                                )}
                            </div>
                        </div>

                        {drRevError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />{drRevError}
                            </div>
                        )}

                        {drRevData && (
                            <>
                                {/* Stat cards */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <Card className="bg-white border shadow-sm">
                                        <CardContent className="p-6">
                                            <p className="text-sm text-slate-500 font-medium">{t('reports.doctorRevenue.bookedTickets')}</p>
                                            <h3 className="text-3xl font-bold mt-1 text-slate-800">{drRevData.grandTotals.bookedTickets}</h3>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-blue-100">
                                        <CardContent className="p-6">
                                            <p className="opacity-80 text-sm font-medium">{t('reports.doctorRevenue.totalRevenue')}</p>
                                            <h3 className="text-3xl font-bold mt-1">{formatCurrency(drRevData.grandTotals.totalRevenue)}</h3>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
                                        <CardContent className="p-6">
                                            <p className="opacity-80 text-sm font-medium">{t('reports.doctorRevenue.doctorAmount')}</p>
                                            <h3 className="text-3xl font-bold mt-1">{formatCurrency(drRevData.grandTotals.doctorAmount)}</h3>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Revenue table */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between print:hidden">
                                        <CardTitle className="flex items-center gap-2">
                                            <Stethoscope className="h-5 w-5" />
                                            {t('reports.doctorRevenue.printTitle')} — {drRevData.doctor.name}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div ref={printDrRevRef} className="print:block">
                                            <PrintableLayout
                                                title={t('reports.doctorRevenue.printTitle', { lng: printLang })}
                                                subtitle={drRevData.doctor.name}
                                                printedBy={user?.username}
                                                showInUI={false}
                                            >
                                                {!drRevData.dailyData.length ? (
                                                    <div className="text-center py-12 text-slate-500"><AlertCircle className="h-8 w-8 mx-auto mb-3 text-slate-300" /><p>{t('reports.noData')}</p></div>
                                                ) : (
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full text-sm">
                                                            <thead>
                                                                <tr className="border-b bg-slate-50">
                                                                    <th className="p-3 font-semibold text-slate-600 text-left">{t('reports.doctorRevenue.date')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-center">{t('reports.doctorRevenue.bookedTickets')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-right">{t('reports.doctorRevenue.totalRevenue')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-right bg-blue-50/50">{t('reports.doctorRevenue.doctorAmount')}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody className="divide-y divide-slate-100">
                                                                {drRevData.dailyData.map((row) => (
                                                                    <tr key={row.date} className="hover:bg-slate-50 transition-colors">
                                                                        <td className="p-3 text-slate-700 font-medium">{formatDate(row.date)}</td>
                                                                        <td className="p-3 text-center text-slate-600">{row.bookedTickets}</td>
                                                                        <td className="p-3 text-right text-slate-600 font-medium">{formatCurrency(row.totalRevenue)}</td>
                                                                        <td className="p-3 text-right text-blue-700 font-bold bg-blue-50/30">{formatCurrency(row.doctorAmount)}</td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>
                                                            <tfoot className="border-t-2 border-slate-300 bg-slate-100 font-bold">
                                                                <tr>
                                                                    <td className="p-3 text-slate-900">{t('reports.summary.grandTotal')}</td>
                                                                    <td className="p-3 text-center text-slate-900">{drRevData.grandTotals.bookedTickets}</td>
                                                                    <td className="p-3 text-right text-slate-900">{formatCurrency(drRevData.grandTotals.totalRevenue)}</td>
                                                                    <td className="p-3 text-right text-blue-800 bg-blue-100/30">{formatCurrency(drRevData.grandTotals.doctorAmount)}</td>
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
                    </TabsContent>

                    {/* ══════════════════════════════════════════
                        TAB 4 — Doctor Salary
                    ══════════════════════════════════════════ */}
                    <TabsContent value="doctorSalary" className="mt-6 space-y-6">

                        {/* Filter bar */}
                        <div className="flex justify-between items-center flex-wrap gap-3">
                            <DoctorDropdown />
                            <div className="flex gap-3 items-center flex-wrap">
                                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                                    <Calendar className="h-4 w-4 text-slate-400" />
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={drSalStartDate} onChange={e => setDrSalStartDate(e.target.value)} />
                                    <span className="text-slate-300">–</span>
                                    <input type="date" className="border-0 text-sm focus:ring-0 p-0 outline-none" value={drSalEndDate} onChange={e => setDrSalEndDate(e.target.value)} />
                                </div>
                                <button
                                    onClick={generateDoctorSalaryReport}
                                    disabled={drSalLoading || !selectedDoctor}
                                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                                >
                                    {drSalLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <DollarSign className="h-4 w-4" />}
                                    {t('reports.generate')}
                                </button>
                                {drSalData && (
                                    <button
                                        onClick={() => handlePrintDrSal()}
                                        className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2 rounded-lg text-sm font-medium transition"
                                    >
                                        <Printer className="h-4 w-4" /> {t('common.print')}
                                    </button>
                                )}
                            </div>
                        </div>

                        {drSalError && (
                            <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-center gap-2">
                                <AlertCircle className="h-5 w-5" />{drSalError}
                            </div>
                        )}

                        {drSalData && (
                            <>
                                {/* Stat cards */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <Card className="bg-gradient-to-br from-slate-700 to-slate-800 text-white border-none">
                                        <CardContent className="p-6">
                                            <p className="opacity-80 text-sm font-medium">{t('reports.doctorSalary.totalAmount')}</p>
                                            <h3 className="text-3xl font-bold mt-1">{drSalData.grandTotals.totalAmount.toLocaleString()} EGP</h3>
                                        </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none">
                                        <CardContent className="p-6">
                                            <p className="opacity-80 text-sm font-medium">{t('reports.doctorSalary.dueAmount')}</p>
                                            <h3 className="text-3xl font-bold mt-1">{drSalData.grandTotals.dueAmount.toLocaleString()} EGP</h3>
                                        </CardContent>
                                    </Card>
                                </div>

                                {/* Salary table */}
                                <Card>
                                    <CardHeader className="flex flex-row items-center justify-between print:hidden">
                                        <CardTitle className="flex items-center gap-2">
                                            <DollarSign className="h-5 w-5" />
                                            {t('reports.doctorSalary.printTitle')} — {drSalData.doctor.name}
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent>
                                        <div ref={printDrSalRef} className="print:block">
                                            <PrintableLayout
                                                title={t('reports.doctorSalary.printTitle', { lng: printLang })}
                                                subtitle={drSalData.doctor.name}
                                                printedBy={user?.username}
                                                showInUI={false}
                                            >
                                                {!drSalData.rows.length ? (
                                                    <div className="text-center py-12 text-slate-500"><AlertCircle className="h-8 w-8 mx-auto mb-3 text-slate-300" /><p>{t('reports.noData')}</p></div>
                                                ) : (
                                                    <div className="overflow-x-auto">
                                                        <table className="w-full text-sm border-collapse">
                                                            <thead>
                                                                <tr className="border border-slate-300 bg-slate-50">
                                                                    <th className="p-3 font-semibold text-slate-600 text-center border border-slate-300">{t('reports.doctorSalary.date')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-center border border-slate-300">{t('reports.doctorSalary.service')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-center border border-slate-300">{t('reports.doctorSalary.count')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-center border border-slate-300">{t('reports.doctorSalary.totalAmount')}</th>
                                                                    <th className="p-3 font-semibold text-slate-600 text-center border border-slate-300">{t('reports.doctorSalary.dueAmount')}</th>
                                                                </tr>
                                                            </thead>
                                                            <tbody>
                                                                {(() => {
                                                                    const rows = drSalData.rows;
                                                                    return rows.map((row, idx) => {
                                                                        const isFirstOfDate = idx === 0 || rows[idx - 1].date !== row.date;
                                                                        const dateRowCount = isFirstOfDate ? rows.filter(r => r.date === row.date).length : 0;
                                                                        return (
                                                                            <tr key={idx} className="border-b border-slate-200 hover:bg-slate-50">
                                                                                {isFirstOfDate && (
                                                                                    <td rowSpan={dateRowCount} className="p-3 font-medium text-slate-700 border border-slate-300 align-top bg-slate-50">
                                                                                        {formatDate(row.date)}
                                                                                    </td>
                                                                                )}
                                                                                <td className="p-3 text-slate-700 border border-slate-300">{row.serviceName}</td>
                                                                                <td className="p-3 text-center text-slate-700 border border-slate-300">{row.count}</td>
                                                                                <td className="p-3 text-center text-slate-700 border border-slate-300">{row.totalAmount.toLocaleString()}</td>
                                                                                <td className="p-3 text-center text-slate-700 border border-slate-300">{row.dueAmount.toLocaleString()}</td>
                                                                            </tr>
                                                                        );
                                                                    });
                                                                })()}
                                                            </tbody>
                                                            <tfoot>
                                                                <tr className="border border-slate-300 bg-slate-100 font-bold">
                                                                    <td className="p-3 text-slate-900 border border-slate-300 text-center" colSpan={3}>{t('reports.summary.grandTotal')}</td>
                                                                    <td className="p-3 text-center text-slate-900 border border-slate-300">{drSalData.grandTotals.totalAmount.toLocaleString()}</td>
                                                                    <td className="p-3 text-center text-slate-900 border border-slate-300">{drSalData.grandTotals.dueAmount.toLocaleString()}</td>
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
                    </TabsContent>

                    {/* ══════════════════════════════════════════
                        TAB 5 — Receptionist
                    ══════════════════════════════════════════ */}
                    <TabsContent value="receptionist" className="mt-6">
                        <ReceptionistReports />
                    </TabsContent>

                    {/* ══════════════════════════════════════════
                        TAB 6 — External Party
                    ══════════════════════════════════════════ */}
                    <TabsContent value="externalParty" className="mt-6">
                        <ExternalPartyReports />
                    </TabsContent>

                </Tabs>
            </div>
        </div>
    );
}
