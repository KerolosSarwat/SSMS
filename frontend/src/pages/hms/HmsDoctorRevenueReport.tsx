import { useState, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import {
    Loader2,
    TrendingUp,
    Search,
    Printer,
    User,
    Calendar,
    Stethoscope,
    FileText,
    Download,
    Scissors
} from 'lucide-react';
import { format, startOfMonth, endOfMonth } from 'date-fns';
import { useAuth } from '../../contexts/AuthContext';
import { useReactToPrint } from 'react-to-print';
import PrintableLayout from '../../components/PrintableLayout';

export default function HmsDoctorRevenueReport() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();
    const [doctorId, setDoctorId] = useState<string>('all');
    const [startDate, setStartDate] = useState(format(startOfMonth(new Date()), 'yyyy-MM-dd'));
    const [endDate, setEndDate] = useState(format(endOfMonth(new Date()), 'yyyy-MM-dd'));

    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Revenue_Report_${new Date().toISOString().split('T')[0]}`
    });

    const { data: reportData, isLoading, refetch, isFetching } = useQuery({
        queryKey: ['hms-doctor-revenue-report', doctorId, startDate, endDate],
        queryFn: () => hmsService.getDoctorRevenueReport({
            doctorId: doctorId === 'all' ? undefined : Number(doctorId),
            startDate,
            endDate
        })
    });

    const { data: doctors } = useQuery({
        queryKey: ['clinic-doctors'],
        queryFn: hmsService.getClinicDoctors
    });

    const groups = Array.isArray(reportData) ? reportData : [];

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header / Filters */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <TrendingUp className="h-8 w-8 text-blue-600" />
                    <div>
                        <h1 className="text-3xl font-bold text-slate-800">{t('nav.hmsDoctorRevenueReport')}</h1>
                        <p className="text-sm text-slate-500 italic">{t('hms.reports.doctorRevenue.description')}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 print:hidden">
                    <Button variant="outline" onClick={() => handlePrint()} className="gap-2 bg-slate-900 text-white hover:bg-slate-800 border-none">
                        <Printer className="h-4 w-4" />
                        {t('common.print')}
                    </Button>
                    <Button variant="outline" className="gap-2">
                        <Download className="h-4 w-4" />
                        {t('hms.reports.actions.export')}
                    </Button>
                </div>
            </div>

            {/* Filter Bar */}
            <Card className="print:hidden border-none shadow-sm bg-slate-50">
                <CardContent className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400">{t('admin.doctors.selectDoctor')}</label>
                        <Select value={doctorId} onValueChange={setDoctorId}>
                            <SelectTrigger className="bg-white">
                                <SelectValue placeholder={t('admin.doctors.selectDoctor')} />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">{t('hms.reports.allDoctors')}</SelectItem>
                                {doctors?.map((d: any) => (
                                    <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400">{t('hms.reports.startDate')}</label>
                        <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} className="bg-white" />
                    </div>
                    <div className="space-y-1.5">
                        <label className="text-[10px] font-black uppercase text-slate-400">{t('hms.reports.endDate')}</label>
                        <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} className="bg-white" />
                    </div>
                    <Button onClick={() => refetch()} disabled={isLoading || isFetching} className="bg-blue-600 hover:bg-blue-700 font-bold">
                        {isLoading || isFetching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4 mr-2" />}
                        {t('hms.reports.generate')}
                    </Button>
                </CardContent>
            </Card>

            {isLoading ? (
                <div className="flex justify-center p-20">
                    <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
                </div>
            ) : groups.length === 0 ? (
                <Card className="p-20 text-center border-dashed">
                    <FileText className="h-16 w-16 mx-auto mb-4 opacity-10" />
                    <p className="text-lg font-medium text-slate-400">{t('hms.reports.noData')}</p>
                </Card>
            ) : (
                <div className="space-y-12">
                    {groups.map((group: any) => (
                        <Card key={group.doctor.id} className="overflow-hidden border-none shadow-lg">
                            <CardHeader className="bg-gradient-to-r from-slate-800 to-slate-900 text-white py-6">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div className="flex items-center gap-4">
                                        <div className="h-14 w-14 rounded-full bg-white/10 flex items-center justify-center border border-white/20">
                                            <User className="h-7 w-7 text-blue-400" />
                                        </div>
                                        <div>
                                            <CardTitle className="text-2xl font-black tracking-tight">{group.doctor.name}</CardTitle>
                                            <p className="text-xs text-slate-400 font-bold uppercase tracking-widest flex items-center gap-1.5">
                                                <Stethoscope className="h-3.5 w-3.5" />
                                                {group.doctor.specialization || t('hms.reports.printable.common.surgeon')}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-3 gap-6 bg-black/20 p-4 rounded-xl border border-white/5">
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('hms.reports.debt.table.clinicServices')}</p>
                                            <p className="text-xl font-black leading-none">{group.totalServices}</p>
                                        </div>
                                        <div className="text-center">
                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{t('hms.reports.debt.table.surgeries')}</p>
                                            <p className="text-xl font-black leading-none">{group.totalSurgeries}</p>
                                        </div>
                                        <div className="text-center md:text-right">
                                            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mb-1">{t('hms.reports.debt.table.totalEarnings')}</p>
                                            <p className="text-xl font-black leading-none text-blue-400">{group.totalDoctorEarnings.toLocaleString()} <span className="text-[10px]">{t('currency.egp')}</span></p>
                                        </div>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent className="p-0">
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm">
                                        <thead>
                                            <tr className="bg-slate-50 border-b">
                                                <th className="p-4 font-bold text-slate-600 text-left">{t('hms.reports.detailed.date')}</th>
                                                <th className="p-4 font-bold text-slate-600 text-left">{t('hms.reports.detailed.patient')}</th>
                                                <th className="p-4 font-bold text-slate-600 text-left">{t('hms.reports.printable.surgeonReceipt.role')}</th>
                                                <th className="p-4 font-bold text-slate-600 text-left">{t('hms.reports.detailed.services')}</th>
                                                <th className="p-4 font-bold text-blue-600 text-right">{t('hms.reports.printable.statement.netAmount')}</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y">
                                            {group.items.map((item: any) => (
                                                <tr key={item.id} className="hover:bg-slate-50/50 transition-colors">
                                                    <td className="p-4 whitespace-nowrap">
                                                        <div className="flex items-center gap-2">
                                                            <Calendar className="h-3.5 w-3.5 text-slate-400" />
                                                            <span className="font-mono text-xs">{new Date(item.date).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-US')}</span>
                                                        </div>
                                                    </td>
                                                    <td className="p-4">
                                                        <p className="font-bold text-slate-800">{item.patientName}</p>
                                                        <p className="text-[10px] text-slate-400 font-mono uppercase">#{item.admissionNumber}</p>
                                                    </td>
                                                    <td className="p-4">
                                                        <span className="font-medium text-[10px] uppercase font-bold text-slate-600 bg-slate-200 px-2 py-1 rounded">
                                                            {item.type === 'SURGERY'
                                                                ? (t(`${item.role}`) || item.role.replace('_', ' '))
                                                                : t('hms.reports.printable.common.professionalRole', { defaultValue: 'Professional' })}
                                                        </span>
                                                    </td>
                                                    <td className="p-4">
                                                        <div className="flex items-center gap-2">
                                                            {item.type === 'SURGERY' ? <Scissors className="h-3.5 w-3.5 text-indigo-500" /> : <Stethoscope className="h-3.5 w-3.5 text-emerald-500" />}
                                                            <p className="font-medium">{item.description}</p>
                                                        </div>
                                                        {item.type === 'SERVICE' && item.note && (
                                                            <p className="text-[10px] text-slate-400 italic ml-5">{item.note}</p>
                                                        )}
                                                    </td>
                                                    <td className="p-4 text-right font-black text-blue-600 text-base">
                                                        {item.doctorShare.toLocaleString()} <span className="text-[10px] font-normal">{t('currency.egp')}</span>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </CardContent>
                        </Card>
                    ))}

                    {/* Grand Summary */}
                    <Card className="bg-blue-600 text-white border-none shadow-2xl shadow-blue-200">
                        <CardContent className="p-8 flex flex-col md:flex-row justify-between items-center gap-6">
                            <div className="flex items-center gap-4">
                                <div className="h-16 w-16 rounded-full bg-white/20 flex items-center justify-center animate-pulse">
                                    <TrendingUp className="h-8 w-8" />
                                </div>
                                <div>
                                    <h3 className="text-2xl font-black">{t('hms.reports.summary.grandTotal')}</h3>
                                    <p className="text-blue-100 italic">{t('hms.reports.printable.statement.period')}: {startDate} - {endDate}</p>
                                </div>
                            </div>
                            <div className="flex gap-12">
                                <div className="text-right">
                                    <p className="text-xs font-black text-blue-200 uppercase tracking-widest mb-1">{t('hms.reports.summary.totalPatients')}</p>
                                    <p className="text-4xl font-black">
                                        {groups.reduce((acc: any, g: any) => acc + (g.totalServices + g.totalSurgeries), 0)}
                                    </p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-black text-blue-200 uppercase tracking-widest mb-1">{t('hms.reports.debt.table.totalEarnings')}</p>
                                    <p className="text-4xl font-black">
                                        {groups.reduce((acc: any, g: any) => acc + g.totalDoctorEarnings, 0).toLocaleString()} <span className="text-xl">{t('currency.egp')}</span>
                                    </p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            )}

            {/* Hidden Printable Area */}
            <div ref={printRef} className="hidden print:block">
                <PrintableLayout
                    title={t('nav.hmsDoctorRevenueReport')}
                    printedBy={user?.username}
                >
                    {groups.map((group: any) => (
                        <div key={group.doctor.id} className="mb-12 page-break-after-avoid">
                            {/* Doctor Header */}
                            <div className="bg-slate-100 p-6 rounded-lg border border-slate-200 mb-6 flex justify-between items-center">
                                <div>
                                    <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">{t('hms.reports.printable.statement.doctorDetails')}</p>
                                    <h2 className="text-2xl font-bold">{group.doctor.name}</h2>
                                    <p className="text-slate-600">{group.doctor.specialization || t('hms.reports.printable.common.surgeon')}</p>
                                </div>
                                <div className="text-right">
                                    <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                                        <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.reports.debt.table.clinicEarnings')}</span>
                                        <span className="font-bold">{group.totalServiceEarnings.toLocaleString()} {t('currency.egp')}</span>
                                        <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.reports.debt.table.surgeryEarnings')}</span>
                                        <span className="font-bold">{group.totalSurgeryEarnings.toLocaleString()} {t('currency.egp')}</span>
                                        <span className="text-blue-600 font-black uppercase text-xs border-t pt-1">{t('hms.reports.debt.table.totalEarnings')}</span>
                                        <span className="text-blue-600 font-black text-lg border-t pt-1">{group.totalDoctorEarnings.toLocaleString()} {t('currency.egp')}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Items Table */}
                            <table className="w-full text-sm text-left mb-8 border-collapse">
                                <thead>
                                    <tr className="border-b-2 border-slate-800 text-slate-800 font-bold uppercase text-[10px] tracking-wider">
                                        <th className="py-3 px-2 w-24">{t('hms.reports.detailed.date')}</th>
                                        <th className="py-3 px-2 w-48">{t('hms.reports.detailed.patient')}</th>
                                        <th className="py-3 px-2 w-32">{t('hms.reports.printable.surgeonReceipt.role')}</th>
                                        <th className="py-3 px-2">{t('hms.reports.detailed.services')}</th>
                                        <th className="py-3 px-2 text-right">{t('hms.reports.printable.statement.netAmount')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {group.items.map((item: any, i: number) => (
                                        <tr key={item.id} className={`border-b border-slate-200 ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                                            <td className="py-3 px-2 font-mono text-[10px]">{new Date(item.date).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-US')}</td>
                                            <td className="py-3 px-2">
                                                <p className="font-bold">{item.patientName}</p>
                                                <p className="text-[10px] text-slate-400">#{item.admissionNumber}</p>
                                            </td>
                                            <td className="py-3 px-2 text-[10px] font-bold">
                                                {item.type === 'SURGERY'
                                                    ? (t(`${item.role}`) || item.role.replace('_', ' '))
                                                    : t('hms.reports.printable.common.professionalRole', { defaultValue: 'Professional' })}
                                            </td>
                                            <td className="py-3 px-2">
                                                <div className="flex items-start gap-1">
                                                    <span className="font-bold">[{item.type === 'SURGERY' ? t('hms.reports.debt.table.surgeries') : t('hms.reports.debt.table.clinicServices')}]</span>
                                                    <span>{item.description}</span>
                                                </div>
                                            </td>
                                            <td className="py-3 px-2 text-right font-bold">
                                                {item.doctorShare.toLocaleString()} {t('currency.egp')}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Signatures for Print */}
                            <div className="mt-12 grid grid-cols-2 gap-12 text-center" style={{ pageBreakInside: 'avoid' }}>
                                <div>
                                    <div className="w-full border-b border-slate-300 mb-2 h-10"></div>
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[8px]">{t('hms.reports.printable.common.authSignature')}</p>
                                </div>
                                <div>
                                    <div className="w-full border-b border-slate-300 mb-2 h-10"></div>
                                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[8px]">{t('hms.reports.printable.common.medicalSignature')}</p>
                                </div>
                            </div>
                        </div>
                    ))}
                </PrintableLayout>
            </div>
        </div>
    );
}
