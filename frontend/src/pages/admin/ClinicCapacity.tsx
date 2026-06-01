import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '@/services/hmsService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Loader2, RefreshCw, AlertTriangle, CheckCircle2, TrendingUp, Users } from 'lucide-react';
import { format } from 'date-fns';

export default function ClinicCapacity() {
    const { t } = useTranslation();
    
    const { data: capacity = [], isLoading, error, refetch, isRefetching } = useQuery({
        queryKey: ['clinicCapacity'],
        queryFn: hmsService.getClinicCapacity,
        refetchInterval: 60000 // Auto-refresh every minute
    });

    if (isLoading) return (
        <div className="flex h-64 items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
        </div>
    );

    if (error) return (
        <Card className="border-red-200 bg-red-50">
            <CardContent className="p-6 flex flex-col items-center gap-4">
                <AlertTriangle className="h-10 w-10 text-red-500" />
                <p className="text-red-700 font-medium">{t('dashboard.capacity.errorLoad')}</p>
                <Button onClick={() => refetch()}>{t('dashboard.capacity.refresh')}</Button>
            </CardContent>
        </Card>
    );

    const criticalClinics = capacity.filter((c: any) => c.status === 'CRITICAL');
    const totalAppointments = capacity.reduce((acc: number, c: any) => acc + c.currentLoad, 0);

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t('dashboard.capacity.title')}</h1>
                    <p className="text-slate-500">{t('dashboard.capacity.subtitle')}</p>
                </div>
                <div className="flex items-center gap-4">
                    <span className="text-xs text-slate-400">
                        {t('dashboard.capacity.lastUpdated')}: {format(new Date(), 'HH:mm:ss')}
                    </span>
                    <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => refetch()}
                        disabled={isRefetching}
                        className="gap-2"
                    >
                        <RefreshCw className={`h-4 w-4 ${isRefetching ? 'animate-spin' : ''}`} />
                        {t('dashboard.capacity.refresh')}
                    </Button>
                </div>
            </div>

            {/* Top Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <Card className="bg-blue-600 text-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">{t('dashboard.capacity.stats.totalAppointments')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{totalAppointments}</div>
                        <p className="text-xs opacity-70 mt-1 flex items-center gap-1">
                            <Users className="h-3 w-3" /> {capacity.length} {t('dashboard.capacity.allClinics')}
                        </p>
                    </CardContent>
                </Card>

                <Card className={criticalClinics.length > 0 ? "bg-red-500 text-white" : "bg-green-500 text-white"}>
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">{t('dashboard.capacity.stats.criticalAlerts')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-3xl font-bold">{criticalClinics.length}</div>
                        <p className="text-xs opacity-70 mt-1">
                            {criticalClinics.length > 0 ? t('dashboard.capacity.criticalAlertsDescription') : t('dashboard.capacity.status.stableLoad')}
                        </p>
                    </CardContent>
                </Card>

                <Card className="bg-indigo-600 text-white">
                    <CardHeader className="pb-2">
                        <CardTitle className="text-sm font-medium opacity-80">{t('dashboard.capacity.autoRefresh')}</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-xl font-bold flex items-center gap-2">
                            <CheckCircle2 className="h-5 w-5" /> 60s
                        </div>
                        <p className="text-xs opacity-70 mt-1">Real-time sync enabled</p>
                    </CardContent>
                </Card>
            </div>

            {/* Clinic List */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {capacity.map((clinic: any) => (
                    <Card key={clinic.id} className="overflow-hidden border-slate-200 hover:border-blue-300 transition-colors">
                        <CardHeader className="pb-3 flex flex-row items-center justify-between space-y-0">
                            <div>
                                <CardTitle className="text-lg">{clinic.name}</CardTitle>
                                <CardDescription className="text-xs mt-1">
                                    ID: {clinic.id} | {t('dashboard.capacity.outpatientClinic')}
                                </CardDescription>
                            </div>
                            <Badge className={
                                clinic.status === 'CRITICAL' ? "bg-red-100 text-red-700 hover:bg-red-200" :
                                clinic.status === 'NEAR_CAPACITY' ? "bg-amber-100 text-amber-700 hover:bg-amber-200" :
                                "bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                            }>
                                {t(`dashboard.capacity.status.${clinic.status.toLowerCase().replace(/_([a-z])/g, (g:any) => g[1].toUpperCase())}`)}
                            </Badge>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div className="flex justify-between text-sm">
                                    <span className="text-slate-500 font-medium">
                                        {clinic.currentLoad} / {clinic.maxCapacity} {t('dashboard.capacity.appointmentsToday')}
                                    </span>
                                    <span className={`font-bold ${clinic.loadPercentage > 90 ? 'text-red-600' : 'text-slate-700'}`}>
                                        {Math.round(clinic.loadPercentage)}%
                                    </span>
                                </div>
                                <Progress 
                                    value={clinic.loadPercentage} 
                                    className="h-2"
                                    indicatorClassName={
                                        clinic.loadPercentage > 90 ? "bg-red-500" :
                                        clinic.loadPercentage > 75 ? "bg-amber-500" :
                                        "bg-blue-500"
                                    }
                                />
                                <div className="flex items-center gap-2 text-xs text-slate-400">
                                    <TrendingUp className="h-3 w-3" />
                                    <span>Average daily growth: 4.2%</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                ))}
            </div>

            {capacity.length === 0 && (
                <div className="p-12 text-center border-2 border-dashed rounded-xl bg-slate-50">
                    <p className="text-slate-500 italic">{t('dashboard.capacity.noClinicAdmin')}</p>
                </div>
            )}
        </div>
    );
}
