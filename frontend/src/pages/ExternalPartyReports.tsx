import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { useTranslation } from 'react-i18next';
import { reportService } from '@/services/reportService';
import { getExternalParties } from '@/services/externalParty.service';
import { useAuth } from '@/contexts/AuthContext';
import type {
    ExternalPartyReportResponse,
} from '@/services/reportService';
import type { ExternalParty } from '@/services/externalParty.service';
import { FileText, Building2 } from 'lucide-react';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';

export default function ExternalPartyReports() {
    const { user } = useAuth();
    const { t, i18n } = useTranslation();

    const [parties, setParties] = useState<ExternalParty[]>([]);
    const [selectedParty, setSelectedParty] = useState<number | null>(null);
    const [report, setReport] = useState<ExternalPartyReportResponse | null>(null);
    const [loading, setLoading] = useState(false);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [settings, setSettings] = useState<SystemSettings | null>(null);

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
            const data = await reportService.getExternalPartyReport(
                selectedParty,
                startDate || undefined,
                endDate || undefined
            );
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
        <>
            <style>{`
                @media print {
                    body * { visibility: hidden; }
                    .printable-content, .printable-content * { visibility: visible; }
                    .printable-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print { display: none !important; }
                    .print-header { display: block !important; }
                    .print-footer {
                        position: fixed;
                        bottom: 0;
                        left: 0;
                        right: 0;
                        padding-top: 8px;
                        background: white;
                        border-top: 1px solid #cbd5e1;
                    }
                    .grand-total-row { background-color: #dbeafe !important; }
                }
                @page {
                    size: portrait;
                    margin: 5mm 5mm;
                }
                .print-header { display: none; }
            `}</style>

            <div className="printable-content pb-16">

                {/* ── Print-only header ── */}
                <div className="print-header mb-4 text-center border-b-2 border-slate-300 pb-3">
                    {settings?.headerImageUrl ? (
                        <img
                            src={`http://localhost:3000${settings.headerImageUrl}`}
                            alt="Hospital Header"
                            className="max-h-24 object-contain mx-auto mb-2"
                        />
                    ) : (
                        <h1 className="text-2xl font-bold text-slate-900">
                            {settings?.systemName || t('app.hospitalName', { lng: printLang })}
                        </h1>
                    )}
                    <p className="text-slate-600 font-medium mt-1">
                        {t('externalPartyReport.printHeader', { lng: printLang })}
                        {report && ` — ${report.party.name}`}
                    </p>
                    {(startDate || endDate) && (
                        <p className="text-slate-500 text-sm mt-1">
                            {startDate && formatDateTime(startDate + 'T00:00:00')}
                            {startDate && endDate && ' – '}
                            {endDate && formatDateTime(endDate + 'T00:00:00')}
                        </p>
                    )}
                </div>

                {/* ── Filters ── */}
                <div className="bg-white p-6 rounded-lg shadow mb-6 no-print">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <Building2 className="h-4 w-4 inline mr-1" />
                                {t('externalPartyReport.selectParty')}
                            </label>
                            <select
                                value={selectedParty || ''}
                                onChange={(e) => setSelectedParty(Number(e.target.value))}
                                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">{t('externalPartyReport.chooseParty')}</option>
                                {parties.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                    </option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {t('externalPartyReport.startDate')}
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
                                {t('externalPartyReport.endDate')}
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
                                disabled={!selectedParty || loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                            >
                                <FileText className="h-4 w-4 mr-2" />
                                {loading ? t('common.loading') : t('externalPartyReport.generate')}
                            </Button>
                        </div>
                    </div>
                </div>

                {/* ── Report ── */}
                {report && (
                    <>
                        {/* Summary cards — screen only */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 no-print">
                            <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                                <p className="text-sm text-slate-500 mb-1">{t('externalPartyReport.totalBilled')}</p>
                                <p className="text-2xl font-bold text-slate-900">
                                    {report.grandTotals.totalAmount.toFixed(2)}
                                </p>
                            </div>
                            <div className="bg-green-50 p-4 rounded-lg shadow border border-green-200">
                                <p className="text-sm text-green-600 mb-1">{t('externalPartyReport.totalPaid')}</p>
                                <p className="text-2xl font-bold text-green-900">
                                    {report.grandTotals.paidAmount.toFixed(2)}
                                </p>
                            </div>
                            <div className="bg-amber-50 p-4 rounded-lg shadow border border-amber-200">
                                <p className="text-sm text-amber-600 mb-1">{t('externalPartyReport.totalRemaining')}</p>
                                <p className="text-2xl font-bold text-amber-900">
                                    {report.grandTotals.remainingAmount.toFixed(2)}
                                </p>
                            </div>
                        </div>

                        {/* Table */}
                        <div className="bg-white rounded-lg shadow overflow-hidden">
                            <div className="px-6 py-4 border-b border-slate-200">
                                <h3 className="text-lg font-semibold text-slate-900">
                                    {report.party.name}
                                    <span className="ml-2 text-sm font-normal text-slate-500">
                                        ({t('externalPartyReport.discountRate')}: {report.party.discountRate}%)
                                    </span>
                                </h3>
                            </div>

                            {report.records.length === 0 ? (
                                <div className="p-8 text-center text-slate-500">
                                    {t('externalPartyReport.noRecords')}
                                </div>
                            ) : (
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead className="bg-slate-50 border-b border-slate-200">
                                            <tr>
                                                <th className={`px-4 py-3 ${thAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.ticketId')}
                                                </th>
                                                <th className={`px-4 py-3 ${thAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.patient')}
                                                </th>
                                                <th className={`px-4 py-3 ${thAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.clinic')}
                                                </th>
                                                <th className={`px-4 py-3 ${thAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.date')}
                                                </th>
                                                <th className={`px-4 py-3 ${numAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.totalAmount')}
                                                </th>
                                                <th className={`px-4 py-3 ${numAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.paidAmount')}
                                                </th>
                                                <th className={`px-4 py-3 ${numAlign} text-xs font-semibold text-slate-600 uppercase tracking-wider`}>
                                                    {t('externalPartyReport.table.remaining')}
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {report.records.map((rec) => (
                                                <tr key={rec.id} className="hover:bg-slate-50">
                                                    <td className={`px-4 py-3 font-medium text-blue-600 ${thAlign}`}>
                                                        {rec.reservationNumber}
                                                    </td>
                                                    <td className={`px-4 py-3 text-slate-900 ${thAlign}`}>
                                                        {rec.patient.firstName} {rec.patient.lastName}
                                                    </td>
                                                    <td className={`px-4 py-3 text-slate-700 ${thAlign}`}>
                                                        {rec.clinic.name}
                                                    </td>
                                                    <td className={`px-4 py-3 text-slate-700 ${thAlign}`}>
                                                        {formatDateTime(rec.startTime)}
                                                    </td>
                                                    <td className={`px-4 py-3 ${numAlign} text-slate-900`}>
                                                        {rec.totalAmount.toFixed(2)}
                                                    </td>
                                                    <td className={`px-4 py-3 ${numAlign} text-green-700`}>
                                                        {rec.paidAmount.toFixed(2)}
                                                    </td>
                                                    <td className={`px-4 py-3 ${numAlign} font-semibold text-amber-700`}>
                                                        {rec.remainingAmount.toFixed(2)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                        <tfoot className="bg-blue-50 border-t-2 border-blue-300 grand-total-row">
                                            <tr>
                                                <td colSpan={4} className={`px-4 py-4 ${numAlign} text-sm font-bold text-slate-800`}>
                                                    {t('externalPartyReport.grandTotal')}
                                                </td>
                                                <td className={`px-4 py-4 ${numAlign} text-sm font-bold text-slate-800`}>
                                                    {report.grandTotals.totalAmount.toFixed(2)}
                                                </td>
                                                <td className={`px-4 py-4 ${numAlign} text-sm font-bold text-green-700`}>
                                                    {report.grandTotals.paidAmount.toFixed(2)}
                                                </td>
                                                <td className={`px-4 py-4 ${numAlign} text-lg font-extrabold text-blue-700`}>
                                                    {report.grandTotals.remainingAmount.toFixed(2)}
                                                </td>
                                            </tr>
                                        </tfoot>
                                    </table>
                                </div>
                            )}
                        </div>

                        {/* Print footer */}
                        <div className="hidden print:flex print-footer justify-between items-center text-xs text-slate-500 pt-2">
                            <p>{t('externalPartyReport.printedBy')}: {user?.username}</p>
                            <p>{formatDateTime(new Date().toISOString())}</p>
                        </div>
                    </>
                )}
            </div>
        </>
    );
}
