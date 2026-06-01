import { useState, useEffect, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Loader2, Package, Calendar, Building, ShieldCheck, Printer, PlusCircle, FileText } from 'lucide-react';
import PrintableLayout from '../../components/PrintableLayout';
import HmsQuickChargePanel from '../../components/HmsQuickChargePanel';
import HmsPatientStatementPrint from '../../components/print/HmsPatientStatementPrint';
import HmsConsumablesAuditPrint from '../../components/print/HmsConsumablesAuditPrint';

export default function HmsReports() {
    const { t } = useTranslation();
    const [quickChargeAdmissionId, setQuickChargeAdmissionId] = useState<number | null>(null);
    const [statementAdmissionId, setStatementAdmissionId] = useState<number | null>(null);
    const [auditAdmissionId, setAuditAdmissionId] = useState<number | null>(null);
    const [viewingAdmissionId, setViewingAdmissionId] = useState<number | null>(null);
    const [viewingType, setViewingType] = useState<'statement' | 'audit' | null>(null);
    const [dateRange, setDateRange] = useState({
        start: new Date(new Date().setDate(new Date().getDate() - 30)).toISOString().split('T')[0],
        end: new Date().toISOString().split('T')[0]
    });

    const printCashRef = useRef<HTMLDivElement>(null);
    const printDebtRef = useRef<HTMLDivElement>(null);
    const printProfitRef = useRef<HTMLDivElement>(null);
    const printInsuranceRef = useRef<HTMLDivElement>(null);
    const printOccupancyRef = useRef<HTMLDivElement>(null);

    const handlePrintCash = useReactToPrint({ contentRef: printCashRef });
    const handlePrintDebt = useReactToPrint({ contentRef: printDebtRef });
    const handlePrintProfit = useReactToPrint({ contentRef: printProfitRef });
    const handlePrintInsurance = useReactToPrint({ contentRef: printInsuranceRef });
    const handlePrintOccupancy = useReactToPrint({ contentRef: printOccupancyRef });

    const { data: cashier, isLoading: ld1 } = useQuery({
        queryKey: ['hms-cashier', dateRange],
        queryFn: () => hmsService.getDailyCashierSummary({ startDate: dateRange.start, endDate: dateRange.end })
    });

    const { data: debt, isLoading: ld2 } = useQuery({
        queryKey: ['hms-debt'],
        queryFn: hmsService.getInHouseDebtReport
    });

    const { data: profit, isLoading: ld3 } = useQuery({
        queryKey: ['hms-profit'],
        queryFn: hmsService.getPackageProfitabilityReport
    });
    
    const { data: insurance, isLoading: ld4 } = useQuery({
        queryKey: ['hms-insurance'],
        queryFn: hmsService.getInsuranceRevenueReport
    });
    
    const { data: occupancy, isLoading: ld5 } = useQuery({
        queryKey: ['hms-occupancy'],
        queryFn: hmsService.getOccupancyStatistics
    });

    if (ld1 || ld2 || ld3 || ld4 || ld5) return <div className="p-8 flex justify-center"><Loader2 className="animate-spin h-8 w-8 text-blue-500" /></div>;

    return (
        <div className="space-y-6 flex relative">
            <HmsQuickChargePanel admissionId={quickChargeAdmissionId} onClose={() => setQuickChargeAdmissionId(null)} />
            <div className="flex-1 space-y-6">
            <div className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-bold text-slate-800">{t('hms.reports.title')}</h1>
                    <p className="text-slate-500 mt-1">{t('hms.reports.subtitle')}</p>
                </div>
                <div className="flex gap-2 items-center bg-white p-2 rounded-lg border shadow-sm">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    <input type="date" className="border-0 text-sm focus:ring-0 p-0" value={dateRange.start} onChange={e => setDateRange(prev => ({ ...prev, start: e.target.value }))} />
                    <span className="text-slate-300">-</span>
                    <input type="date" className="border-0 text-sm focus:ring-0 p-0" value={dateRange.end} onChange={e => setDateRange(prev => ({ ...prev, end: e.target.value }))} />
                </div>
            </div>

            <Tabs defaultValue="cash" className="w-full">
                <TabsList className="grid w-full grid-cols-5 h-12">
                    <TabsTrigger value="cash" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full">{t('hms.reports.cashier')}</TabsTrigger>
                    <TabsTrigger value="debt" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full">{t('hms.reports.debt.title')}</TabsTrigger>
                    <TabsTrigger value="profit" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full">{t('hms.reports.profit.title')}</TabsTrigger>
                    <TabsTrigger value="insurance" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full">{t('hms.reports.insurance.title')}</TabsTrigger>
                    <TabsTrigger value="occupancy" className="text-sm border-b-2 data-[state=active]:border-blue-600 rounded-none h-full">{t('hms.reports.occupancy.title')}</TabsTrigger>
                </TabsList>

                {/* Cashier Summary Tab */}
                <TabsContent value="cash" className="mt-6 space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white border-none shadow-blue-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="opacity-80 text-sm font-medium">{t('hms.reports.cashFlow.totalCash')}</p>
                                        <h3 className="text-3xl font-bold mt-1">EGP {(cashier?.totals?.CASH || 0).toLocaleString()}</h3>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-slate-800 text-white border-none">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="opacity-80 text-sm font-medium">{t('hms.reports.cashFlow.totalCard')}</p>
                                        <h3 className="text-3xl font-bold mt-1">EGP {(cashier?.totals?.CARD || 0).toLocaleString()}</h3>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                        <Card className="bg-gradient-to-br from-indigo-500 to-indigo-600 text-white border-none shadow-indigo-100">
                            <CardContent className="p-6">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <p className="opacity-80 text-sm font-medium">{t('hms.reports.insurance.title')}</p>
                                        <h3 className="text-3xl font-bold mt-1">EGP {(cashier?.totals?.INSURANCE || 0).toLocaleString()}</h3>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <div>
                                <CardTitle>{t('hms.reports.cashFlow.title')}</CardTitle>
                                <CardDescription>{t('hms.reports.cashFlow.subtitle')}</CardDescription>
                            </div>
                            <button onClick={() => handlePrintCash()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                                <Printer className="h-4 w-4" /> {t('common.print')}
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div ref={printCashRef} className="print:block">
                                <PrintableLayout title={t('hms.reports.cashFlow.title')} subtitle={`${new Date().toLocaleDateString()} — ${dateRange.start} → ${dateRange.end}`}>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50">
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.time')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.patient')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.purpose')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.method')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.amount')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.cashier')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {cashier?.items?.map((tx: any) => (
                                            <tr key={tx.id} className="border-b hover:bg-slate-50 transition">
                                                <td className="p-3">{new Date(tx.time).toLocaleTimeString()}</td>
                                                <td className="p-3 font-medium text-slate-900">{tx.patientName}</td>
                                                <td className="p-3 text-slate-500">{tx.purpose}</td>
                                                <td className="p-3">
                                                    <span className={`px-2 py-0.5 rounded-full text-xs font-bold uppercase ${tx.method === 'CASH' ? 'bg-green-100 text-green-700' : tx.method === 'CARD' ? 'bg-blue-100 text-blue-700' : 'bg-purple-100 text-purple-700'}`}>
                                                        {tx.method}
                                                    </span>
                                                </td>
                                                <td className="p-3 font-bold">EGP {(Number(tx.amount) || 0).toLocaleString()}</td>
                                                <td className="p-3 text-slate-500">{tx.collectedBy}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* In-House Debt Tab */}
                <TabsContent value="debt" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <div>
                                <CardTitle>{t('hms.reports.debt.title')}</CardTitle>
                                <CardDescription>{t('hms.reports.debt.description')}</CardDescription>
                            </div>
                            <button onClick={() => handlePrintDebt()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                                <Printer className="h-4 w-4" /> {t('common.print')}
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div ref={printDebtRef} className="print:block">
                                <PrintableLayout title={t('hms.reports.debt.title')} subtitle={t('hms.reports.debt.description')}>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50">
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.status')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.patient')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.location')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.admitted')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.totalBilled')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.totalPaid')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.balance')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('hms.reports.debt.table.alert')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center print:hidden">{t('common.actions')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {debt?.map((adm: any) => (
                                            <tr key={adm.id} className="border-b hover:bg-slate-50 transition">
                                                <td className="p-3 items-center">
                                                    <span className={`h-2 w-2 rounded-full inline-block mr-2 ${adm.status === 'ACTIVE' ? 'bg-green-500' : 'bg-slate-300'}`} />
                                                    {adm.status}
                                                </td>
                                                <td className="p-3">
                                                    <p className="font-bold">{adm.patient.firstName} {adm.patient.lastName}</p>
                                                    <p className="text-xs text-slate-400">#{adm.admissionNumber}</p>
                                                </td>
                                                <td className="p-3 text-slate-600">{adm.bed?.ward} - {adm.bed?.roomNumber}</td>
                                                <td className="p-3">{new Date(adm.admittedAt).toLocaleDateString()}</td>
                                                <td className="p-3 font-medium">EGP {(Number(adm.totalAmount) || 0).toLocaleString()}</td>
                                                <td className="p-3 text-green-600">EGP {(Number(adm.totalPaid) || 0).toLocaleString()}</td>
                                                <td className="p-3 font-bold text-red-600">EGP {(Number(adm.outstandingBalance) || 0).toLocaleString()}</td>
                                                <td className="p-3 text-center">
                                                    <div className="flex items-center justify-center gap-1 bg-slate-100 rounded-full px-2 py-1 w-fit mx-auto border border-slate-200">
                                                        <div className={`h-3 w-3 rounded-full ${adm.statusTrafficLight === 'GREEN' ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-green-500/20'}`} />
                                                        <div className={`h-3 w-3 rounded-full ${adm.statusTrafficLight === 'YELLOW' ? 'bg-yellow-400 shadow-[0_0_8px_rgba(250,204,21,0.6)]' : 'bg-yellow-400/20'}`} />
                                                        <div className={`h-3 w-3 rounded-full ${adm.statusTrafficLight === 'RED' ? 'bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.6)]' : 'bg-red-500/20'}`} />
                                                    </div>
                                                </td>
                                                <td className="p-3 text-center print:hidden">
                                                    <div className="flex gap-1 justify-center">
                                                        {adm.status === 'ACTIVE' && (
                                                            <>
                                                                <button 
                                                                    onClick={() => setQuickChargeAdmissionId(adm.id)} 
                                                                    className="text-blue-600 hover:text-white border border-blue-100 hover:border-blue-600 hover:bg-blue-600 transition p-1.5 rounded-full"
                                                                    title={t('hms.reports.printable.audit.title')}
                                                                >
                                                                    <PlusCircle className="h-4 w-4" />
                                                                </button>
                                                                 <button 
                                                                    onClick={() => { setViewingAdmissionId(adm.id); setViewingType('statement'); }} 
                                                                    className="text-indigo-600 hover:text-white border border-indigo-100 hover:border-indigo-600 hover:bg-indigo-600 transition p-1.5 rounded-full"
                                                                    title={t('hms.reports.printable.statement.title')}
                                                                >
                                                                    <FileText className="h-4 w-4" />
                                                                </button>
                                                                <button 
                                                                    onClick={() => { setViewingAdmissionId(adm.id); setViewingType('audit'); }} 
                                                                    className="text-orange-600 hover:text-white border border-orange-100 hover:border-orange-600 hover:bg-orange-600 transition p-1.5 rounded-full"
                                                                    title={t('hms.reports.printable.audit.title')}
                                                                >
                                                                    <Package className="h-4 w-4" />
                                                                </button>
                                                                <button 
                                                                    onClick={() => setStatementAdmissionId(adm.id)} 
                                                                    className="text-slate-400 hover:text-white border border-slate-100 hover:border-slate-500 hover:bg-slate-500 transition p-1.5 rounded-full"
                                                                    title={t('common.print')}
                                                                >
                                                                    <Printer className="h-4 w-4" />
                                                                </button>
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Profitability Tab */}
                <TabsContent value="profit" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <div>
                                <CardTitle>{t('hms.reports.profit.title')}</CardTitle>
                                <CardDescription>{t('hms.reports.profit.description')}</CardDescription>
                            </div>
                            <button onClick={() => handlePrintProfit()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                                <Printer className="h-4 w-4" /> {t('common.print')}
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div ref={printProfitRef} className="print:block">
                                <PrintableLayout title={t('hms.reports.profit.title')} subtitle={t('hms.reports.profit.description')}>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50">
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.profit.table.name')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.profit.table.cases')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.profit.table.basePrice')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.profit.table.extraBilled')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.profit.table.actualRev')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {profit?.map((pkg: any) => (
                                            <tr key={pkg.id} className="border-b hover:bg-slate-50">
                                                <td className="p-3 font-bold flex items-center gap-2 text-slate-700">
                                                    <Package className="h-4 w-4 text-slate-400" />
                                                    {pkg.packageName}
                                                </td>
                                                <td className="p-3">{pkg.totalCases}</td>
                                                <td className="p-3 text-slate-500">EGP {(pkg.packagePrice || 0).toLocaleString()}</td>
                                                <td className="p-3 text-blue-600">+EGP {(pkg.totalExtraChargesBilled || 0).toLocaleString()}</td>
                                                <td className="p-3 font-bold text-slate-900">EGP {(pkg.totalRevenuePerCase || 0).toLocaleString()}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
                
                {/* Insurance Tab */}
                <TabsContent value="insurance" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <div>
                                <CardTitle>{t('hms.reports.insurance.title')}</CardTitle>
                                <CardDescription>{t('hms.reports.insurance.description')}</CardDescription>
                            </div>
                            <button onClick={() => handlePrintInsurance()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                                <Printer className="h-4 w-4" /> {t('common.print')}
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div ref={printInsuranceRef} className="print:block">
                                <PrintableLayout title={t('hms.reports.insurance.title')} subtitle={t('hms.reports.insurance.description')}>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50">
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.insurance.company')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.cashFlow.table.patient')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.admitted')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.totalBilled')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.totalPaid')}</th>
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.reports.debt.table.balance')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('common.days')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {insurance?.map((item: any) => (
                                            <tr key={item.id} className="border-b hover:bg-slate-50">
                                                <td className="p-3 font-bold text-indigo-700 flex items-center gap-2">
                                                    <ShieldCheck className="h-4 w-4" />
                                                    {item.companyName}
                                                </td>
                                                <td className="p-3">{item.patientName}</td>
                                                <td className="p-3 text-slate-500">{new Date(item.admittedAt).toLocaleDateString()}</td>
                                                <td className="p-3">EGP {(item.totalBilled || 0).toLocaleString()}</td>
                                                <td className="p-3 text-green-600">EGP {(item.patientCopayment || 0).toLocaleString()}</td>
                                                <td className="p-3 font-bold text-red-600">EGP {(item.netAmountDue || 0).toLocaleString()}</td>
                                                <td className="p-3 text-center">
                                                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${item.daysOutstanding > 30 ? 'bg-red-100 text-red-700' : 'bg-slate-100 text-slate-700'}`}>
                                                        {item.daysOutstanding} {t('common.days')}
                                                    </span>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Occupancy Tab */}
                <TabsContent value="occupancy" className="mt-6">
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between print:hidden">
                            <div>
                                <CardTitle>{t('hms.reports.occupancy.title')}</CardTitle>
                                <CardDescription>{t('hms.reports.occupancy.description')}</CardDescription>
                            </div>
                            <button onClick={() => handlePrintOccupancy()} className="flex items-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg text-sm font-medium transition">
                                <Printer className="h-4 w-4" /> {t('common.print')}
                            </button>
                        </CardHeader>
                        <CardContent>
                            <div ref={printOccupancyRef} className="print:block">
                                <PrintableLayout title={t('hms.reports.occupancy.title')} subtitle={t('hms.reports.occupancy.description')}>
                                <div className="overflow-x-auto">
                                    <table className="w-full text-sm text-left">
                                    <thead>
                                        <tr className="border-b bg-slate-50">
                                            <th className="p-3 font-semibold text-slate-600">{t('hms.bedMap.ward')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('hms.bedMap.capacity')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('hms.bedMap.occupied')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('hms.reports.occupancy.rate')}</th>
                                            <th className="p-3 font-semibold text-slate-600 text-center">{t('common.days')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {occupancy?.map((dept: any) => (
                                            <tr key={dept.department} className="border-b hover:bg-slate-50">
                                                <td className="p-3 font-bold text-slate-700 flex items-center gap-2">
                                                    <Building className="h-4 w-4 text-slate-400" />
                                                    {dept.department}
                                                </td>
                                                <td className="p-3 text-center text-slate-500">{dept.capacity}</td>
                                                <td className="p-3 text-center font-medium">{dept.occupied}</td>
                                                <td className="p-3 text-center">
                                                    <div className="w-full bg-slate-200 rounded-full h-2.5 mt-2 overflow-hidden shadow-inner">
                                                        <div className={`h-2.5 rounded-full ${dept.occupancyPercentage > 80 ? 'bg-red-500' : dept.occupancyPercentage > 50 ? 'bg-yellow-400' : 'bg-green-500'}`} style={{ width: `${dept.occupancyPercentage}%` }}></div>
                                                    </div>
                                                    <span className="text-xs font-bold mt-1 inline-block">{dept.occupancyPercentage.toFixed(1)}%</span>
                                                </td>
                                                <td className="p-3 text-center font-bold text-blue-600">{dept.averageStay.toFixed(1)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </PrintableLayout>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>

            {/* Print Modals / Loaders */}
            {statementAdmissionId && (
                <div className="hidden print:block print:w-full print:bg-white print:fixed print:inset-0 print:z-50 print:m-0 print:p-0">
                    <StatementSummaryLoader admissionId={statementAdmissionId} onClose={() => setStatementAdmissionId(null)} type="statement" />
                </div>
            )}
            {auditAdmissionId && (
                <div className="hidden print:block print:w-full print:bg-white print:fixed print:inset-0 print:z-50 print:m-0 print:p-0">
                    <StatementSummaryLoader admissionId={auditAdmissionId} onClose={() => setAuditAdmissionId(null)} type="audit" />
                </div>
            )}
            
            {/* View Modal Overlay */}
            {viewingAdmissionId && viewingType && (
                <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-200">
                    <div className="bg-white w-full max-w-6xl h-full flex flex-col rounded-3xl shadow-2xl overflow-hidden border">
                        <div className="p-6 border-b flex justify-between items-center bg-slate-50/50">
                            <h2 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                                {viewingType === 'statement' ? <FileText className="text-indigo-600" /> : <Package className="text-orange-600" />}
                                {viewingType === 'statement' ? t('hms.reports.printable.statement.title') : t('hms.reports.printable.audit.title')}
                            </h2>
                            <div className="flex gap-3">
                                <button 
                                    onClick={() => {
                                        if (viewingType === 'statement') setStatementAdmissionId(viewingAdmissionId);
                                        else setAuditAdmissionId(viewingAdmissionId);
                                    }}
                                    className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-xl text-sm font-bold transition shadow-lg shadow-indigo-100"
                                >
                                    <Printer className="h-4 w-4" /> {t('common.print')}
                                </button>
                                <button 
                                    onClick={() => { setViewingAdmissionId(null); setViewingType(null); }}
                                    className="flex items-center gap-2 bg-white hover:bg-slate-100 text-slate-600 px-5 py-2 rounded-xl text-sm font-bold border transition"
                                >
                                    {t('common.close')}
                                </button>
                            </div>
                        </div>
                        <div className="flex-1 overflow-y-auto p-10 bg-slate-200/30">
                            <StatementSummaryLoader 
                                admissionId={viewingAdmissionId} 
                                onClose={() => { setViewingAdmissionId(null); setViewingType(null); }} 
                                type={viewingType} 
                                isViewingInUI={true}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
        </div>
    );
}

function StatementSummaryLoader({ admissionId, onClose, type, isViewingInUI }: { admissionId: number, onClose: () => void, type: 'statement' | 'audit', isViewingInUI?: boolean }) {
    const { data: details, isLoading } = useQuery({
        queryKey: ['admissionStatement', admissionId],
        queryFn: () => hmsService.getAdmissionDetails(admissionId)
    });

    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `${type}_${admissionId}`,
        onAfterPrint: () => {
            if (!isViewingInUI) onClose();
        }
    });

    // Auto-trigger print if NOT viewing in UI
    const printTriggered = useRef(false);
    useEffect(() => {
        if (details && !isViewingInUI && !printTriggered.current && printRef.current) {
            printTriggered.current = true;
            setTimeout(() => handlePrint(), 500);
        }
    }, [details, isViewingInUI, handlePrint]);

    if (isLoading || !details) return (
        <div className="flex flex-col items-center justify-center p-20 gap-4">
            <Loader2 className="h-10 w-10 text-indigo-600 animate-spin" />
            <p className="text-slate-500 font-medium animate-pulse">Loading report data...</p>
        </div>
    );

    return (
        <div className="relative">
            {!isViewingInUI && (
                <button onClick={onClose} className="absolute right-4 top-4 px-4 py-2 border rounded text-slate-500 hover:bg-slate-100 print:hidden z-10 w-48 mx-auto left-4 right-auto md:left-auto md:right-4 bg-white shadow-lg font-bold">
                    Cancel Print
                </button>
            )}
            
            {/* Dedicated hidden print block for perfect unmodified printing */}
            <div className="hidden print:block">
                <div ref={printRef}>
                    {type === 'statement' ? (
                        <HmsPatientStatementPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} showInUI={false} />
                    ) : (
                        <HmsConsumablesAuditPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} showInUI={false} />
                    )}
                </div>
            </div>

            {/* UI Viewer (if applicable) */}
            {isViewingInUI && (
                <div className="print:hidden">
                    {type === 'statement' ? (
                        <HmsPatientStatementPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} showInUI={true} />
                    ) : (
                        <HmsConsumablesAuditPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} showInUI={true} />
                    )}
                </div>
            )}
        </div>
    );
}
