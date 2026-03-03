import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { format, startOfWeek, endOfWeek, isToday, parseISO } from 'date-fns';
import { enUS, arEG } from 'date-fns/locale';
import { reportService } from '@/services/reportService';
import type { Reservation } from '@/services/reportService';
import adminService from '@/services/adminService';
import type { Doctor } from '@/services/adminService';
import { useAuth } from '@/contexts/AuthContext';

import {
    Clock,
    Calendar as CalendarIcon,
    FileText,
    MoreHorizontal,
    UserCircle2,
    RefreshCw,
    User
} from 'lucide-react';
import { Button } from '@/components/ui/button';

// Helper to determine status color matches the screenshot
function getStatusColor(status: string) {
    switch (status) {
        case 'CONFIRMED': return 'bg-sky-100 text-sky-700'; // Like "IN PROGRESS" blue
        case 'COMPLETED': return 'bg-green-100 text-green-700';
        case 'CANCELLED': return 'bg-red-100 text-red-700';
        case 'PENDING': return 'bg-amber-100 text-amber-700'; // "SCHEDULED"
        default: return 'bg-slate-100 text-slate-700';
    }
}

function getStatusBorderLeft(status: string) {
    switch (status) {
        case 'CONFIRMED': return 'border-l-sky-500';
        case 'COMPLETED': return 'border-l-green-500';
        case 'CANCELLED': return 'border-l-red-500';
        case 'PENDING': return 'border-l-amber-500';
        default: return 'border-l-slate-300';
    }
}

export default function Appointments() {
    const { t, i18n } = useTranslation();
    const { user } = useAuth();

    const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
    const [appointments, setAppointments] = useState<Reservation[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);

    // Filters
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
    const [selectedStatus, setSelectedStatus] = useState<string>('');

    const dateLocale = i18n.language === 'ar' ? arEG : enUS;
    const now = new Date();

    // Fetch doctors for the filter
    useEffect(() => {
        const fetchDoctors = async () => {
            try {
                const response = await adminService.getAllDoctors({ limit: 100 });
                const docs = Array.isArray(response) ? response : response.doctors;
                setDoctors(docs);
                if (docs.length > 0) {
                    setSelectedDoctorId(docs[0].id.toString());
                }
            } catch (error) {
                console.error("Failed to load doctors", error);
            }
        };
        fetchDoctors();
    }, []);

    // Fetch appointments
    const fetchAppointments = useCallback(async (silent = false) => {
        if (!selectedDoctorId) return;

        try {
            if (!silent) setIsLoading(true);
            else setIsRefreshing(true);

            let startDate, endDate;

            if (viewMode === 'day') {
                startDate = format(now, 'yyyy-MM-dd');
                endDate = format(now, 'yyyy-MM-dd');
            } else {
                startDate = format(startOfWeek(now, { weekStartsOn: 0 }), 'yyyy-MM-dd');
                endDate = format(endOfWeek(now, { weekStartsOn: 0 }), 'yyyy-MM-dd');
            }

            const res = await reportService.getAllReservations({
                doctorId: parseInt(selectedDoctorId),
                startDate,
                endDate,
                status: selectedStatus || undefined,
                limit: 100, // Show all for this doctor/period
            });

            // Sort by start time
            const sorted = res.appointments.sort((a, b) =>
                new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
            );

            setAppointments(sorted);
        } catch (error) {
            console.error("Failed to fetch appointments:", error);
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [selectedDoctorId, selectedStatus, viewMode]);

    useEffect(() => {
        fetchAppointments();
    }, [fetchAppointments]);

    // Grouping for week view
    const groupedByDay = useMemo(() => {
        if (viewMode === 'day') return null;

        const groups: Record<string, Reservation[]> = {};
        appointments.forEach(apt => {
            const dayStr = format(parseISO(apt.startTime), 'yyyy-MM-dd');
            if (!groups[dayStr]) groups[dayStr] = [];
            groups[dayStr].push(apt);
        });
        return groups;
    }, [appointments, viewMode]);

    // Headers & Subtitles
    const subtitleDay = t('appointmentsView.subtitleToday', {
        date: format(now, "EEEE, MMM do", { locale: dateLocale }),
        count: appointments.length
    });

    const weekStart = startOfWeek(now, { weekStartsOn: 0 });
    const weekEnd = endOfWeek(now, { weekStartsOn: 0 });
    const subtitleWeek = t('appointmentsView.subtitleWeek', {
        startDate: format(weekStart, 'MMM d', { locale: dateLocale }),
        endDate: format(weekEnd, 'MMM d, yyyy', { locale: dateLocale }),
        count: appointments.length
    });

    const renderCard = (apt: Reservation, idx: number) => {
        const start = parseISO(apt.startTime);
        const end = parseISO(apt.endTime);
        const durationMins = Math.round((end.getTime() - start.getTime()) / 60000);

        // Mocking an avatar color based on ID for visual variety
        const avatarColors = ['bg-rose-100 text-rose-600', 'bg-blue-100 text-blue-600', 'bg-emerald-100 text-emerald-600', 'bg-amber-100 text-amber-600', 'bg-purple-100 text-purple-600'];
        const avatarColor = avatarColors[apt.patient.id % avatarColors.length];
        const initials = `${apt.patient.firstName[0]}${apt.patient.lastName[0]}`.toUpperCase();

        return (
            <div key={apt.id} className={`bg-white rounded-2xl border border-slate-200 border-l-4 ${getStatusBorderLeft(apt.status)} shadow-sm p-5 flex flex-col gap-4 hover:shadow-md transition-shadow`}>
                {/* Header */}
                <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 sm:h-12 sm:w-12 rounded-full ${avatarColor} flex items-center justify-center font-bold text-sm sm:text-base shrink-0`}>
                            {initials}
                        </div>
                        <div>
                            <h3 className="font-semibold text-slate-900 leading-tight">
                                {apt.patient.firstName} {apt.patient.lastName}
                            </h3>
                            <p className="text-xs text-slate-500 mt-0.5">
                                {t('appointmentsView.card.patientId')}: {apt.patient.mRN}
                            </p>
                        </div>
                    </div>

                    <span className={`text-[10px] sm:text-xs font-bold px-2 py-1 rounded-full uppercase tracking-wider ${getStatusColor(apt.status)}`}>
                        {t(`appointmentsView.status.${apt.status}`)}
                    </span>
                </div>

                {/* Time & Service */}
                <div className="space-y-2.5 mt-2">
                    <div className="flex items-center gap-2.5 text-slate-600 text-sm">
                        <Clock className="h-4 w-4 text-slate-400" />
                        <span>
                            {format(start, 'hh:mm a', { locale: dateLocale })} - {format(end, 'hh:mm a', { locale: dateLocale })}
                            <span className="text-slate-400 ml-1">
                                ({t('appointmentsView.card.mins', { n: durationMins })})
                            </span>
                        </span>
                    </div>

                    <div className="flex items-start gap-2.5 text-slate-600 text-sm">
                        <FileText className="h-4 w-4 text-slate-400 shrink-0 mt-0.5" />
                        <span className="line-clamp-2">
                            {apt.services.map(s => s.service.name).join(', ') || 'Consultation'}
                        </span>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-auto pt-2">
                    <Button variant="secondary" className="w-full bg-blue-50 text-blue-600 hover:bg-blue-100 hover:text-blue-700">
                        <UserCircle2 className="h-4 w-4 rtl:ml-2 ltr:mr-2" />
                        View Records
                    </Button>
                    <Button variant="ghost" size="icon" className="shrink-0 text-slate-400 hover:text-slate-600 hover:bg-slate-100">
                        <MoreHorizontal className="h-5 w-5" />
                    </Button>
                </div>
            </div>
        );
    };

    return (
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-6">

            {/* Header & View Toggle */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-2 border-b border-slate-100">
                <div>
                    <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
                        {viewMode === 'day' ? t('appointmentsView.titleDay') : t('appointmentsView.titleWeek')}
                    </h1>
                    <p className="text-slate-500 mt-2 font-medium">
                        {viewMode === 'day' ? subtitleDay : subtitleWeek}
                    </p>
                </div>

                <div className="flex items-center gap-4 bg-slate-50 p-1 rounded-xl border border-slate-200 self-start md:self-auto">
                    <button
                        onClick={() => setViewMode('day')}
                        className={`px-5 py-2 font-medium text-sm rounded-lg transition-all ${viewMode === 'day' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {t('appointmentsView.tabs.today')}
                    </button>
                    <button
                        onClick={() => setViewMode('week')}
                        className={`px-5 py-2 font-medium text-sm rounded-lg transition-all ${viewMode === 'week' ? 'bg-white shadow-sm text-slate-900' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                        {t('appointmentsView.tabs.week')}
                    </button>
                </div>
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-xl border border-slate-200/60 shadow-sm">
                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200 min-w-[200px]">
                    <User className="h-4 w-4 text-slate-400 shrink-0" />
                    <select
                        className="bg-transparent border-none outline-none text-sm text-slate-700 w-full cursor-pointer appearance-none"
                        value={selectedDoctorId}
                        onChange={(e) => setSelectedDoctorId(e.target.value)}
                    >
                        <option value="" disabled>{t('appointmentsView.filters.doctor')}</option>
                        {doctors.map(doc => (
                            <option key={doc.id} value={doc.id}>Dr. {doc.name}</option>
                        ))}
                    </select>
                </div>

                <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-lg border border-slate-200">
                    <CalendarIcon className="h-4 w-4 text-slate-400 shrink-0" />
                    <select
                        className="bg-transparent border-none outline-none text-sm text-slate-700 w-full cursor-pointer appearance-none min-w-[120px]"
                        value={selectedStatus}
                        onChange={(e) => setSelectedStatus(e.target.value)}
                    >
                        <option value="">{t('appointmentsView.filters.allStatuses')}</option>
                        <option value="PENDING">{t('appointmentsView.status.PENDING')}</option>
                        <option value="CONFIRMED">{t('appointmentsView.status.CONFIRMED')}</option>
                        <option value="COMPLETED">{t('appointmentsView.status.COMPLETED')}</option>
                        <option value="CANCELLED">{t('appointmentsView.status.CANCELLED')}</option>
                    </select>
                </div>

                <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => fetchAppointments()}
                    disabled={isLoading || isRefreshing}
                    className="ml-auto text-slate-500"
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                </Button>
            </div>

            {/* Main Content */}
            <div className="min-h-[400px]">
                {isLoading ? (
                    <div className="grid gap-4 mt-6 sm:grid-cols-2 lg:grid-cols-3">
                        {Array.from({ length: 3 }).map((_, i) => (
                            <div key={i} className="h-56 bg-slate-100 rounded-2xl animate-pulse"></div>
                        ))}
                    </div>
                ) : appointments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-64 text-center">
                        <div className="h-16 w-16 bg-slate-50 rounded-full flex items-center justify-center mb-4">
                            <CalendarIcon className="h-8 w-8 text-slate-300" />
                        </div>
                        <h3 className="text-lg font-semibold text-slate-700">{t('appointmentsView.noAppointments')}</h3>
                        <p className="text-slate-500 mt-1 max-w-sm">{t('appointmentsView.noAppointmentsHint')}</p>
                    </div>
                ) : viewMode === 'day' ? (
                    <div className="grid gap-5 mt-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                        {appointments.map(renderCard)}
                    </div>
                ) : (
                    <div className="space-y-8 mt-6">
                        {groupedByDay && Object.keys(groupedByDay).sort().map(dayStr => {
                            const date = parseISO(dayStr);
                            const dayApts = groupedByDay[dayStr];
                            return (
                                <div key={dayStr}>
                                    <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-3">
                                        <span>{format(date, 'EEEE, MMM do', { locale: dateLocale })}</span>
                                        <div className="flex-1 h-px bg-slate-200"></div>
                                        <span className="text-xs bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">{dayApts.length}</span>
                                    </h2>
                                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                                        {dayApts.map(renderCard)}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}
