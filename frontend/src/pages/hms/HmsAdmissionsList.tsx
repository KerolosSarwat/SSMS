import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { 
    Loader2, 
    Search, 
    Filter, 
    Users, 
    Calendar,
    CreditCard,
    Stethoscope,
    Building2,
    CalendarCheck,
    ArrowRightCircle,
    Circle
} from 'lucide-react';
import { format } from 'date-fns';

export default function HmsAdmissionsList() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('');
    const [dateFrom, setDateFrom] = useState('');
    const [dateTo, setDateTo] = useState('');

    const { data: admissions = [], isLoading } = useQuery({
        queryKey: ['hms-admissions', statusFilter, dateFrom, dateTo, searchTerm],
        queryFn: () => hmsService.getAdmissions({
            status: statusFilter || undefined,
            startDate: dateFrom || undefined,
            endDate: dateTo || undefined,
            patientName: searchTerm || undefined
        })
    });

    const getStatusStyle = (status: string) => {
        switch (status) {
            case 'ACTIVE':
                return 'bg-green-50 text-green-700 border-green-100';
            case 'DISCHARGED':
                return 'bg-blue-50 text-blue-700 border-blue-100';
            case 'CANCELLED':
                return 'bg-slate-50 text-slate-700 border-slate-100';
            default:
                return 'bg-slate-50 text-slate-700 border-slate-100';
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-100">
                        <Users className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{t('hms.admissionsList.title', { defaultValue: 'Patient Admissions' })}</h1>
                        <p className="text-sm text-slate-500">{t('hms.admissionsList.subtitle', { defaultValue: 'Full historical log of patient entries and discharges' })}</p>
                    </div>
                </div>
            </div>

            <Card className="shadow-sm border-slate-200">
                <CardHeader className="pb-4 pt-6 px-6 border-b bg-slate-50/50">
                    <div className="flex flex-col xl:flex-row gap-4 justify-between items-center">
                        <div className="flex flex-wrap gap-3 w-full xl:w-auto items-center">
                            <div className="relative flex-1 min-w-[200px]">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder={t('common.search')}
                                    className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white transition-all"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            
                            <div className="relative flex-1 min-w-[150px]">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <select
                                    className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-blue-500 outline-none bg-white appearance-none"
                                    value={statusFilter}
                                    onChange={e => setStatusFilter(e.target.value)}
                                >
                                    <option value="">{t('hms.admissionsList.allStatuses', { defaultValue: 'All Statuses' })}</option>
                                    <option value="ACTIVE">{t('hms.admissionsList.active', { defaultValue: 'Active' })}</option>
                                    <option value="DISCHARGED">{t('hms.admissionsList.discharged', { defaultValue: 'Discharged' })}</option>
                                </select>
                            </div>
                        </div>

                        <div className="flex flex-wrap gap-3 w-full xl:w-auto items-center">
                            <div className="flex items-center gap-2 bg-white border rounded-lg px-2 py-1">
                                <Calendar className="h-4 w-4 text-slate-400" />
                                <input
                                    type="date"
                                    className="text-sm border-none focus:ring-0 outline-none p-1"
                                    value={dateFrom}
                                    onChange={e => setDateFrom(e.target.value)}
                                />
                                <span className="text-slate-300">|</span>
                                <input
                                    type="date"
                                    className="text-sm border-none focus:ring-0 outline-none p-1"
                                    value={dateTo}
                                    onChange={e => setDateTo(e.target.value)}
                                />
                            </div>
                        </div>
                    </div>
                </CardHeader>
                
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-600 mb-4" />
                            <p className="font-medium animate-pulse">{t('common.loading')}</p>
                        </div>
                    ) : admissions.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Building2 className="h-16 w-16 mx-auto mb-4 opacity-10" />
                            <p className="text-lg font-medium">{t('common.noResults')}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-slate-50 text-slate-600 uppercase text-[11px] font-black tracking-widest">
                                        <th className="px-6 py-4 text-left">{t('hms.admissionsList.admissionNum', { defaultValue: 'Admission #' })}</th>
                                        <th className="px-6 py-4 text-left">{t('hms.admissionsList.patient', { defaultValue: 'Patient' })}</th>
                                        <th className="px-6 py-4 text-left">{t('hms.admissionsList.type', { defaultValue: 'Type' })}</th>
                                        <th className="px-6 py-4 text-left">{t('hms.admissionsList.dates', { defaultValue: 'Dates' })}</th>
                                        <th className="px-6 py-4 text-left">{t('hms.admissionsList.doctor', { defaultValue: 'Doctor' })}</th>
                                        <th className="px-6 py-4 text-right">{t('hms.admissionsList.finance', { defaultValue: 'Finance' })}</th>
                                        <th className="px-6 py-4 text-center">{t('hms.admissionsList.status', { defaultValue: 'Status' })}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {admissions.map((adm: any) => {
                                        const balance = Number(adm.totalAmount) - Number(adm.totalPaid);
                                        const trafficLight = balance <= 0 ? 'text-green-500' : balance < 5000 ? 'text-yellow-500' : 'text-red-500';

                                        return (
                                            <tr 
                                                key={adm.id} 
                                                className="hover:bg-slate-50/80 transition-colors group cursor-pointer"
                                                onClick={() => navigate(`/dashboard/hms/admission/${adm.id}`)}
                                            >
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-2 py-1 rounded inline-block uppercase tracking-tighter">
                                                    {adm.admissionNumber}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-3">
                                                    <div className="h-8 w-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold">
                                                        {adm.patient.firstName.substring(0, 1)}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900 truncate max-w-[150px]">
                                                            {adm.patient.firstName} {adm.patient.lastName}
                                                        </div>
                                                        <div className="text-[10px] text-slate-400 font-mono tracking-tighter">
                                                            {adm.patient.mRN}
                                                        </div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="text-xs font-semibold text-slate-700">
                                                    {t(`hms.admission.type.${adm.admissionType}`, { defaultValue: adm.admissionType })}
                                                </div>
                                                {adm.bed && (
                                                    <div className="text-[10px] text-slate-400 flex items-center gap-1">
                                                        <Building2 className="h-2.5 w-2.5" />
                                                        {adm.bed.ward} - {adm.bed.roomNumber}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex flex-col gap-1 text-[11px]">
                                                    <div className="flex items-center gap-1.5 text-slate-600">
                                                        <CalendarCheck className="h-3 w-3 text-green-500" />
                                                        {format(new Date(adm.admittedAt), 'yyyy-MM-dd HH:mm')}
                                                    </div>
                                                    {adm.dischargedAt && (
                                                        <div className="flex items-center gap-1.5 text-slate-600">
                                                            <ArrowRightCircle className="h-3 w-3 text-blue-500" />
                                                            {format(new Date(adm.dischargedAt), 'yyyy-MM-dd HH:mm')}
                                                        </div>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 text-slate-700 font-medium">
                                                    <Stethoscope className="h-3.5 w-3.5 text-slate-400" />
                                                    {adm.doctor?.name || adm.visitingDoctor?.name || '---'}
                                                </div>
                                                {adm.surgeryPackage && (
                                                    <div className="text-[10px] text-slate-400">
                                                        {adm.surgeryPackage.name}
                                                    </div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="flex flex-col items-end">
                                                    <div className="text-sm font-bold text-slate-900">
                                                        {Number(adm.totalAmount).toLocaleString()} ج.م
                                                    </div>
                                                    <div className="flex items-center gap-1 text-[10px] text-green-600 font-bold">
                                                        <CreditCard className="h-2.5 w-2.5" />
                                                        {Number(adm.totalPaid).toLocaleString()} ج.م
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-center whitespace-nowrap">
                                                <div className="flex items-center justify-center gap-2">
                                                    <Circle className={`h-2 w-2 fill-current ${trafficLight} animate-pulse`} />
                                                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase border ${getStatusStyle(adm.status)}`}>
                                                        {t(`hms.admissionsList.status.${adm.status}`, { defaultValue: adm.status })}
                                                    </span>
                                                </div>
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
        </div>
    );
}
