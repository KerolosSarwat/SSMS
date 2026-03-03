import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { bookingService } from '@/services/bookingService';
import type { ClinicCapacity } from '@/services/bookingService';
import { Stethoscope, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

// ──────────────────────────────────────────────────────────────────────────────
// Status helper
// ──────────────────────────────────────────────────────────────────────────────

type StatusThreshold = {
    key: string;       // i18n key suffix inside dashboard.capacity.status
    color: string;     // Tailwind text color
    bg: string;        // Tailwind badge bg
    ring: string;      // SVG ring hex color
    dot: string;       // Tailwind dot color
    bar: string;       // Tailwind progress bar color
    cardBorder: string;// Tailwind left-border accent
};

function getStatus(todayCount: number, max: number): StatusThreshold {
    if (todayCount === 0) return { key: 'lowOccupancy', color: 'text-sky-600', bg: 'bg-sky-50', ring: '#0ea5e9', dot: 'bg-sky-500', bar: 'bg-sky-400', cardBorder: 'border-l-sky-300' };
    const pct = todayCount / max;
    if (pct >= 0.9) return { key: 'criticalOccupancy', color: 'text-red-600', bg: 'bg-red-50', ring: '#ef4444', dot: 'bg-red-500', bar: 'bg-red-400', cardBorder: 'border-l-red-400' };
    if (pct >= 0.75) return { key: 'nearCapacity', color: 'text-orange-600', bg: 'bg-orange-50', ring: '#f97316', dot: 'bg-orange-500', bar: 'bg-orange-400', cardBorder: 'border-l-orange-400' };
    if (pct >= 0.5) return { key: 'averageLoad', color: 'text-blue-600', bg: 'bg-blue-50', ring: '#3b82f6', dot: 'bg-blue-500', bar: 'bg-blue-400', cardBorder: 'border-l-blue-400' };
    return { key: 'stableLoad', color: 'text-green-600', bg: 'bg-green-50', ring: '#22c55e', dot: 'bg-green-500', bar: 'bg-green-400', cardBorder: 'border-l-green-400' };
}

// ──────────────────────────────────────────────────────────────────────────────
// Circular progress ring (light-friendly)
// ──────────────────────────────────────────────────────────────────────────────

function RingChart({ pct, color, size = 88 }: { pct: number; color: string; size?: number }) {
    const radius = (size - 12) / 2;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - Math.min(pct, 1));
    const displayPct = Math.round(Math.min(pct, 1) * 100);

    return (
        <div className="relative flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
            <svg width={size} height={size} className="-rotate-90">
                <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth={10} />
                <circle
                    cx={size / 2} cy={size / 2} r={radius}
                    fill="none" stroke={color} strokeWidth={10}
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    style={{ transition: 'stroke-dashoffset 0.7s ease' }}
                />
            </svg>
            <span className="absolute text-slate-700 font-bold text-sm">{displayPct}%</span>
        </div>
    );
}

// ──────────────────────────────────────────────────────────────────────────────
// Clinic card
// ──────────────────────────────────────────────────────────────────────────────

function ClinicCard({ clinic }: { clinic: ClinicCapacity }) {
    const { t } = useTranslation();
    const status = getStatus(clinic.todayCount, clinic.maxBookingsPerDay);
    const pct = clinic.maxBookingsPerDay > 0 ? clinic.todayCount / clinic.maxBookingsPerDay : 0;

    return (
        <div className={`
            bg-white rounded-2xl border border-slate-200 border-l-4 ${status.cardBorder}
            shadow-sm hover:shadow-md transition-shadow duration-200 p-5 flex flex-col gap-3
        `}>
            {/* Header */}
            <div className="flex items-center gap-3 min-w-0">
                <div className="h-9 w-9 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center shrink-0">
                    <Stethoscope className="h-4 w-4 text-blue-600" />
                </div>
                <div className="min-w-0">
                    <h3 className="font-semibold text-slate-800 text-sm leading-tight truncate">{clinic.name}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 uppercase tracking-wide">{t('dashboard.capacity.outpatientClinic')}</p>
                </div>
            </div>

            {/* Ring + Count */}
            <div className="flex items-center gap-4">
                <RingChart pct={pct} color={status.ring} />
                <div className="min-w-0">
                    <p className="text-2xl font-bold text-slate-800 leading-none">
                        {clinic.todayCount}
                        <span className="text-slate-400 font-normal text-base"> / {clinic.maxBookingsPerDay}</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-1">{t('dashboard.capacity.appointmentsToday')}</p>
                    <span className={`mt-2 inline-flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-full border ${status.bg} ${status.color} border-current/20`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
                        {t(`dashboard.capacity.status.${status.key}`)}
                    </span>
                </div>
            </div>

            {/* Progress bar */}
            <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                    className={`h-full rounded-full transition-all duration-700 ${status.bar}`}
                    style={{ width: `${Math.min(pct * 100, 100)}%` }}
                />
            </div>
        </div>
    );
}

// ──────────────────────────────────────────────────────────────────────────────
// Main Dashboard
// ──────────────────────────────────────────────────────────────────────────────

const AUTO_REFRESH_MS = 60_000;

export default function ReceptionistDashboard() {
    const { t, i18n } = useTranslation();
    const [clinics, setClinics] = useState<ClinicCapacity[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isRefreshing, setIsRefreshing] = useState(false);
    const [error, setError] = useState('');
    const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

    const fetchCapacity = useCallback(async (silent = false) => {
        try {
            if (!silent) setIsLoading(true);
            else setIsRefreshing(true);
            setError('');
            const data = await bookingService.getClinicCapacity();
            setClinics(data);
            setLastUpdated(new Date());
        } catch {
            setError(t('dashboard.capacity.errorLoad'));
        } finally {
            setIsLoading(false);
            setIsRefreshing(false);
        }
    }, [t]);

    useEffect(() => { fetchCapacity(); }, [fetchCapacity]);

    useEffect(() => {
        const id = setInterval(() => fetchCapacity(true), AUTO_REFRESH_MS);
        return () => clearInterval(id);
    }, [fetchCapacity]);

    const totalToday = clinics.reduce((s, c) => s + c.todayCount, 0);
    const totalMax = clinics.reduce((s, c) => s + c.maxBookingsPerDay, 0);
    const criticalCount = clinics.filter(c => c.todayCount / c.maxBookingsPerDay >= 0.9).length;

    const today = new Date().toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : undefined, {
        weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });

    const summaryStats = [
        { label: t('dashboard.capacity.stats.totalClinics'), value: clinics.length, color: 'text-blue-600', bg: 'bg-blue-50', border: 'border-blue-100' },
        { label: t('dashboard.capacity.stats.totalAppointments'), value: totalToday, color: 'text-green-600', bg: 'bg-green-50', border: 'border-green-100' },
        { label: t('dashboard.capacity.stats.totalCapacity'), value: totalMax, color: 'text-slate-700', bg: 'bg-slate-50', border: 'border-slate-200' },
        { label: t('dashboard.capacity.stats.atCriticalLoad'), value: criticalCount, color: criticalCount > 0 ? 'text-red-600' : 'text-green-600', bg: criticalCount > 0 ? 'bg-red-50' : 'bg-green-50', border: criticalCount > 0 ? 'border-red-100' : 'border-green-100' },
    ];

    return (
        <div className="space-y-6">

            {/* ── Header ── */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('dashboard.capacity.title')}</h1>
                    <p className="text-slate-500 text-sm mt-1">{today} · {t('dashboard.capacity.subtitle')}</p>
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchCapacity(true)}
                    disabled={isRefreshing}
                    className="gap-2 border-slate-300 text-slate-600 hover:bg-slate-50"
                >
                    <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
                    {t('dashboard.capacity.refresh')}
                </Button>
            </div>

            {/* ── Summary stats ── */}
            {!isLoading && clinics.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {summaryStats.map(s => (
                        <div key={s.label} className={`rounded-xl border ${s.border} ${s.bg} p-4`}>
                            <p className="text-xs text-slate-500">{s.label}</p>
                            <p className={`text-2xl font-bold mt-1 ${s.color}`}>{s.value}</p>
                        </div>
                    ))}
                </div>
            )}

            {/* ── Error ── */}
            {error && (
                <div className="flex items-center gap-3 bg-red-50 border border-red-200 text-red-700 rounded-xl p-4 text-sm">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    {error}
                </div>
            )}

            {/* ── Loading skeleton ── */}
            {isLoading && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {Array.from({ length: 6 }).map((_, i) => (
                        <div key={i} className="rounded-2xl border border-slate-200 bg-slate-100 h-44 animate-pulse" />
                    ))}
                </div>
            )}

            {/* ── Cards grid ── */}
            {!isLoading && clinics.length > 0 && (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {clinics.map(clinic => (
                        <ClinicCard key={clinic.id} clinic={clinic} />
                    ))}
                </div>
            )}

            {/* ── Empty state ── */}
            {!isLoading && !error && clinics.length === 0 && (
                <div className="flex flex-col items-center justify-center h-64 text-slate-400 gap-3">
                    <Stethoscope className="h-12 w-12 opacity-30" />
                    <p className="text-sm">{t('dashboard.capacity.noClinicAdmin')}</p>
                </div>
            )}

            {/* ── Last-updated footnote ── */}
            {lastUpdated && (
                <p className="text-xs text-slate-400 text-right">
                    {t('dashboard.capacity.lastUpdated')}: {lastUpdated.toLocaleTimeString()} · {t('dashboard.capacity.autoRefresh')}
                </p>
            )}
        </div>
    );
}
