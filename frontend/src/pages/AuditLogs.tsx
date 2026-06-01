import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import auditService from '../services/auditService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Search, Filter, Clock, Activity, Database, Terminal } from 'lucide-react';
import { format } from 'date-fns';

export default function AuditLogs() {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [entityFilter, setEntityFilter] = useState('');

    const { data: logs = [], isLoading } = useQuery({
        queryKey: ['auditLogs'],
        queryFn: auditService.getAuditLogs,
        refetchInterval: 30000, // Refresh every 30 seconds
    });

    const filteredLogs = logs.filter(log => {
        const matchesSearch = 
            log.user.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
            (log.details && log.details.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesEntity = entityFilter ? log.entity === entityFilter : true;
        
        return matchesSearch && matchesEntity;
    });

    // Extract unique entities for filter
    const entities = Array.from(new Set(logs.map(log => log.entity))).sort();

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-slate-900 p-2 rounded-xl shadow-lg shadow-slate-200">
                        <Terminal className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{t('audit.title', { defaultValue: 'System Audit Logs' })}</h1>
                        <p className="text-sm text-slate-500">{t('audit.subtitle', { defaultValue: 'Track system activity and user actions' })}</p>
                    </div>
                </div>
            </div>

            <Card className="shadow-sm border-slate-200">
                <CardHeader className="pb-4 pt-6 px-6 border-b bg-slate-50/50">
                    <div className="flex flex-col md:flex-row gap-4 justify-between items-center">
                        <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Activity className="h-5 w-5 text-slate-600" />
                            {t('audit.recentActivity', { defaultValue: 'Recent Activity' })}
                        </CardTitle>
                        
                        <div className="flex flex-wrap gap-3 w-full md:w-auto">
                            <div className="relative flex-1 md:w-64">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <input
                                    type="text"
                                    placeholder={t('audit.searchPlaceholder', { defaultValue: 'Search logs...' })}
                                    className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-slate-900 outline-none bg-white transition-all"
                                    value={searchTerm}
                                    onChange={e => setSearchTerm(e.target.value)}
                                />
                            </div>
                            
                            <div className="relative flex-1 md:w-48">
                                <Filter className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                <select
                                    className="w-full pl-10 pr-4 py-2 text-sm border rounded-lg focus:ring-2 focus:ring-slate-900 outline-none bg-white appearance-none"
                                    value={entityFilter}
                                    onChange={e => setEntityFilter(e.target.value)}
                                >
                                    <option value="">{t('audit.allEntities', { defaultValue: 'All Entities' })}</option>
                                    {entities.map(e => (
                                        <option key={e} value={e}>{e}</option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>
                </CardHeader>
                
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                            <Loader2 className="h-10 w-10 animate-spin text-slate-900 mb-4" />
                            <p className="font-medium animate-pulse">{t('common.loading')}</p>
                        </div>
                    ) : filteredLogs.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Database className="h-16 w-16 mx-auto mb-4 opacity-10" />
                            <p className="text-lg font-medium">{t('audit.noLogs', { defaultValue: 'No audit logs found' })}</p>
                            {searchTerm && <p className="text-sm mt-1">{t('audit.refineSearch', { defaultValue: 'Try refining your search terms' })}</p>}
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-slate-50 text-slate-600 uppercase text-[11px] font-black tracking-widest">
                                        <th className="px-6 py-4 text-left">{t('audit.timestamp', { defaultValue: 'Timestamp' })}</th>
                                        <th className="px-6 py-4 text-left">{t('audit.user', { defaultValue: 'User' })}</th>
                                        <th className="px-6 py-4 text-left">{t('audit.action', { defaultValue: 'Action' })}</th>
                                        <th className="px-6 py-4 text-left">{t('audit.entity', { defaultValue: 'Entity' })}</th>
                                        <th className="px-6 py-4 text-left">{t('audit.details', { defaultValue: 'Details' })}</th>
                                        <th className="px-6 py-4 text-right">{t('audit.ipAddress', { defaultValue: 'IP Address' })}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredLogs.map((log) => (
                                        <tr key={log.id} className="hover:bg-slate-50/80 transition-colors group">
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2 text-slate-900 font-medium">
                                                    <Clock className="h-3.5 w-3.5 text-slate-400" />
                                                    {format(new Date(log.createdAt), 'yyyy-MM-dd HH:mm:ss')}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-2">
                                                    <div className="h-7 w-7 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-bold text-[10px]">
                                                        {log.user.username.substring(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <div className="font-bold text-slate-900">{log.user.username}</div>
                                                        <div className="text-[10px] uppercase font-black tracking-tighter text-slate-400">{log.user.role}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <span className={`px-2.5 py-1 rounded-full text-[10px] font-black tracking-wider uppercase border ${
                                                    log.action.includes('CREATE') ? 'bg-green-50 text-green-700 border-green-100' :
                                                    log.action.includes('UPDATE') || log.action.includes('PATCH') ? 'bg-blue-50 text-blue-700 border-blue-100' :
                                                    log.action.includes('DELETE') ? 'bg-red-50 text-red-700 border-red-100' :
                                                    'bg-slate-100 text-slate-600 border-slate-200'
                                                }`}>
                                                    {log.action}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap">
                                                <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                                                    <Database className="h-3.5 w-3.5 text-slate-400" />
                                                    {log.entity}
                                                    <span className="text-[10px] text-slate-400 font-mono">#{log.entityId}</span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="text-slate-600 max-w-xs truncate group-hover:whitespace-normal group-hover:max-w-md transition-all">
                                                    {log.details || '---'}
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right whitespace-nowrap">
                                                <div className="text-xs font-mono text-slate-400 bg-slate-50 px-2 py-1 rounded inline-block">
                                                    {log.ipAddress || '---'}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

