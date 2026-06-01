import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { reportService } from '@/services/reportService';
import { getExternalParties } from '@/services/externalParty.service';
import { useAuth } from '@/contexts/AuthContext';
import type { ExternalPartyReportResponse } from '@/services/reportService';
import type { ExternalParty } from '@/services/externalParty.service';
import { FileText, Building2, Calendar, Printer, Loader2 } from 'lucide-react';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';
import PrintableLayout from '@/components/PrintableLayout';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default function ExternalPartyReports() {
    const { user } = useAuth();
    const { t, i18n } = useTranslation();

    const [parties, setParties] = useState<ExternalParty[]>([]);
    const [selectedParty, setSelectedParty] = useState<number | null>(null);
    const [report, setReport] = useState<ExternalPartyReportResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState(
        new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0]
    );
    const [endDate, setEndDate] = useState(new Date().toISOString().split('T')[0]);
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({ contentRef: printRef });

    useEffect(() => {
        getExternalParties().then(setParties).catch(console.error);
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    const printLang = settings?.printLanguage || i18n.language;

    const formatDateTime = (dateString: string) => {
        const d = new Date(dateString);
        const dd = String(d.getDate()).padStart(2, '0');
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const yyyy = d.getFullYear();
        const hh = String(d.getHours()).padStart(2, '0');
        const min = String(d.getMinutes()).padStart(2, '0');
        return `${dd}/${mm}/${yyyy} - ${hh}:${min}`;
    };

    const loadReport = async () => {
        if (!selectedParty) return;
        try {
            setLoading(true);
            const data = await reportService.getExternalPartyReport(selectedParty, startDate || undefined, endDate || undefined);
            setReport(data);
        } catch (error: any) {
            console.error('Failed to load external party report:', error);
            alert(error.response?.data?.error || t('common.error.load'));
        } finally {
            setLoading(false);
        }
    };

    const isRtl = i18n.language === 'ar';
    const thAlign = isRtl ? 'text-right' : 'text-left';
    const numAlign = isRtl ? 'text-left' : 'text-right';

    return (
        <div className="space-y-6">

            {/* Filter bar */}
            <div className="flex justify-between items-center flex-wrap gap-3">
                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                    <Building2 className="h-4 w-4 text-slate-400" />
                    <select
                        value={selectedParty || ''}
                        onChange={(e) => setSelectedParty(Number(e.target.value))}
                        className="border-0 text-sm focus:ring-0 p-0 outline-none bg-transparent min-w-[160px]"
                    >
                        <option value="">{t('externalPartyReport.chooseParty')}</option>
                        {parties.map((p) => (
                            <option key={p.id} value={p.id}>{p.name}</option>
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
                        disabled={!selectedParty || loading}
                        className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition shadow-sm"
                    >
                        {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                        {loading ? t('common.loading') : t('externalPartyReport.generate')}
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
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-gradient-to-br from-slate-700 to-slate-800 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('externalPartyReport.totalBilled')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.grandTotals.totalAmount.toFixed(2)} جنيه</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-emerald-500 to-emerald-600 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('externalPartyReport.totalPaid')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.grandTotals.paidAmount.toFixed(2)} جنيه</h3>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-amber-500 to-amber-600 text-white border-none">
                            <CardContent className="p-6">
                                <p className="opacity-80 text-sm font-medium">{t('externalPartyReport.totalRemaining')}</p>
                                <h3 className="text-3xl font-bold mt-1">{report.grandTotals.remainingAmount.toFixed(2)} جنيه</h3>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Table card */}
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <CardTitle className="flex items-center gap-2">
                                <Building2 className="h-5 w-5" />
                                {report.party.name}
                                <span className="text-sm font-normal text-slate-500">
                                    ({t('externalPartyReport.discountRate')}: {report.party.discountRate}%)
                                </span>
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div ref={printRef} className="print:block">
                                <PrintableLayout
                                    title={t('externalPartyReport.printHeader', { lng: printLang })}
                                    subtitle={
                                        <>
                                            {report && <span>{report.party.name}</span>}
                                            {(startDate || endDate) && (
                                                <span className="block mt-1">
                                                    {startDate && formatDateTime(startDate + 'T00:00:00')}
                                                    {startDate && endDate && ' – '}
                                                    {endDate && formatDateTime(endDate + 'T00:00:00')}
                                                </span>
                                            )}
                                        </>
                                    }
                                    printedBy={user?.username}
                                    showInUI={false}
                                >
                                    {report.records.length === 0 ? (
                                        <div className="p-8 text-center text-slate-500">{t('externalPartyReport.noRecords')}</div>
                                    ) : (
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-sm">
                                                <thead>
                                                    <tr className="border-b bg-slate-50">
                                                        <th className={`p-3 font-semibold text-slate-600 ${thAlign}`}>{t('externalPartyReport.table.ticketId')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${thAlign}`}>{t('externalPartyReport.table.patient')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${thAlign}`}>{t('externalPartyReport.table.clinic')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${thAlign}`}>{t('externalPartyReport.table.date')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${numAlign}`}>{t('externalPartyReport.table.totalAmount')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${numAlign}`}>{t('externalPartyReport.table.paidAmount')}</th>
                                                        <th className={`p-3 font-semibold text-slate-600 ${numAlign}`}>{t('externalPartyReport.table.remaining')}</th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {report.records.map((rec) => (
                                                        <tr key={rec.id} className="hover:bg-slate-50 transition">
                                                            <td className={`p-3 font-medium text-blue-600 ${thAlign}`}>{rec.reservationNumber}</td>
                                                            <td className={`p-3 text-slate-900 ${thAlign}`}>{rec.patient.firstName} {rec.patient.lastName}</td>
                                                            <td className={`p-3 text-slate-700 ${thAlign}`}>{rec.clinic.name}</td>
                                                            <td className={`p-3 text-slate-700 ${thAlign}`}>{formatDateTime(rec.startTime)}</td>
                                                            <td className={`p-3 text-slate-900 ${numAlign}`}>{rec.totalAmount.toFixed(2)} جنيه</td>
                                                            <td className={`p-3 text-green-700 ${numAlign}`}>{rec.paidAmount.toFixed(2)} جنيه</td>
                                                            <td className={`p-3 font-semibold text-amber-700 ${numAlign}`}>{rec.remainingAmount.toFixed(2)} جنيه</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                                <tfoot className="bg-slate-100 border-t-2 border-slate-300 font-bold">
                                                    <tr>
                                                        <td colSpan={4} className={`p-3 text-slate-800 text-sm ${numAlign}`}>{t('externalPartyReport.grandTotal')}</td>
                                                        <td className={`p-3 text-slate-800 text-sm ${numAlign}`}>{report.grandTotals.totalAmount.toFixed(2)} جنيه</td>
                                                        <td className={`p-3 text-green-700 text-sm ${numAlign}`}>{report.grandTotals.paidAmount.toFixed(2)} جنيه</td>
                                                        <td className={`p-3 text-blue-700 text-base ${numAlign}`}>{report.grandTotals.remainingAmount.toFixed(2)} جنيه</td>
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
