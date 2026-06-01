import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Loader2, 
    Plus, 
    Edit2, 
    Trash2, 
    Shield, 
    Check, 
    X,
    Settings2,
    Percent
} from 'lucide-react';

export default function HmsSurgeryRoles() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [isAdding, setIsAdding] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);

    // Form state
    const [name, setName] = useState('');
    const [defaultShare, setDefaultShare] = useState<number>(0);
    const [isDefault, setIsDefault] = useState(false);

    const { data: roles = [], isLoading } = useQuery({
        queryKey: ['surgery-roles'],
        queryFn: hmsService.getSurgeryRoles
    });

    const createMutation = useMutation({
        mutationFn: hmsService.createSurgeryRole,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surgery-roles'] });
            resetForm();
        }
    });

    const updateMutation = useMutation({
        mutationFn: ({ id, data }: { id: number, data: any }) => hmsService.updateSurgeryRole(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surgery-roles'] });
            resetForm();
        }
    });

    const deleteMutation = useMutation({
        mutationFn: hmsService.deleteSurgeryRole,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['surgery-roles'] });
        }
    });

    const resetForm = () => {
        setName('');
        setDefaultShare(0);
        setIsDefault(false);
        setIsAdding(false);
        setEditingId(null);
    };

    const handleEdit = (role: any) => {
        setName(role.name);
        setDefaultShare(Number(role.defaultShare));
        setIsDefault(role.isDefault);
        setEditingId(role.id);
        setIsAdding(false);
    };

    const handleSubmit = () => {
        const data = { name, defaultShare, isDefault };
        if (editingId) {
            updateMutation.mutate({ id: editingId, data });
        } else {
            createMutation.mutate(data);
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <div className="bg-indigo-600 p-2 rounded-xl shadow-lg shadow-indigo-100">
                        <Shield className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-slate-900">{t('hms.surgeryRoles.title', { defaultValue: 'Surgery Team Roles' })}</h1>
                        <p className="text-sm text-slate-500">{t('hms.surgeryRoles.subtitle', { defaultValue: 'Define roles and default commission shares for the surgical team' })}</p>
                    </div>
                </div>
                {!isAdding && !editingId && (
                    <Button 
                        onClick={() => setIsAdding(true)}
                        className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-6 h-11 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        {t('hms.surgeryRoles.addNew', { defaultValue: 'Add New Role' })}
                    </Button>
                )}
            </div>

            {(isAdding || editingId) && (
                <Card className="shadow-lg border-indigo-100 animate-in fade-in slide-in-from-top-4 duration-300">
                    <CardHeader className="bg-slate-50/50 border-b">
                        <CardTitle className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Settings2 className="h-5 w-5 text-indigo-500" />
                            {editingId ? t('hms.surgeryRoles.editRole', { defaultValue: 'Edit Role' }) : t('hms.surgeryRoles.newRole', { defaultValue: 'New Surgery Role' })}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6">
                        <div className="grid sm:grid-cols-3 gap-6">
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hms.surgeryRoles.roleName', { defaultValue: 'Role Name' })}</label>
                                <input 
                                    type="text"
                                    className="w-full h-11 px-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50/50 transition-all font-medium"
                                    placeholder="e.g. Primary Surgeon"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500">{t('hms.surgeryRoles.defaultShare', { defaultValue: 'Default Share (%)' })}</label>
                                <div className="relative">
                                    <Percent className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                                    <input 
                                        type="number"
                                        className="w-full h-11 pl-10 pr-4 border rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none bg-slate-50/50 transition-all font-medium"
                                        placeholder="0"
                                        value={defaultShare}
                                        onChange={e => setDefaultShare(Number(e.target.value))}
                                    />
                                </div>
                            </div>
                            <div className="flex items-end pb-1">
                                <label className="flex items-center gap-3 cursor-pointer group">
                                    <input 
                                        type="checkbox"
                                        className="h-5 w-5 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                                        checked={isDefault}
                                        onChange={e => setIsDefault(e.target.checked)}
                                    />
                                    <span className="text-sm font-bold text-slate-600 group-hover:text-indigo-600 transition-colors">
                                        {t('hms.surgeryRoles.includeByDefault', { defaultValue: 'Include by default in new admissions' })}
                                    </span>
                                </label>
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 mt-8 pt-6 border-t">
                            <Button variant="ghost" onClick={resetForm} className="rounded-xl h-11 px-6">
                                <X className="h-4 w-4 mr-2" />
                                {t('common.cancel')}
                            </Button>
                            <Button 
                                onClick={handleSubmit}
                                disabled={!name || createMutation.isPending || updateMutation.isPending}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl px-8 h-11 shadow-lg shadow-indigo-100 transition-all active:scale-95"
                            >
                                {(createMutation.isPending || updateMutation.isPending) ? <Loader2 className="h-5 w-5 animate-spin" /> : <Check className="h-4 w-4 mr-2" />}
                                {editingId ? t('common.save') : t('common.create')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            <Card className="shadow-sm border-slate-200 overflow-hidden">
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex flex-col items-center justify-center p-20 text-slate-400">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-600 mb-4" />
                            <p className="font-medium animate-pulse">{t('common.loading')}</p>
                        </div>
                    ) : roles.length === 0 ? (
                        <div className="text-center py-20 bg-slate-50/50">
                            <div className="bg-white h-16 w-16 rounded-full flex items-center justify-center mx-auto mb-4 shadow-sm">
                                <Shield className="h-8 w-8 text-slate-200" />
                            </div>
                            <p className="text-slate-400 font-medium">{t('hms.surgeryRoles.empty', { defaultValue: 'No surgery roles defined yet' })}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-slate-50 text-slate-600 uppercase text-[11px] font-black tracking-widest">
                                        <th className="px-6 py-4 text-left">{t('hms.surgeryRoles.role', { defaultValue: 'Role' })}</th>
                                        <th className="px-6 py-4 text-center">{t('hms.surgeryRoles.defaultShare', { defaultValue: 'Default Share' })}</th>
                                        <th className="px-6 py-4 text-center">{t('hms.surgeryRoles.isDefault', { defaultValue: 'Auto-Include' })}</th>
                                        <th className="px-6 py-4 text-right">{t('common.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {roles.map((role: any) => (
                                        <tr key={role.id} className="hover:bg-indigo-50/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-black text-slate-900">{role.name}</div>
                                                <div className="text-[10px] text-slate-400 font-mono">ID: {role.id}</div>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-black bg-indigo-50 text-indigo-700 border border-indigo-100">
                                                    {Number(role.defaultShare)}%
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-center">
                                                {role.isDefault ? (
                                                    <span className="text-green-600 flex justify-center"><Check className="h-5 w-5" /></span>
                                                ) : (
                                                    <span className="text-slate-200 flex justify-center"><X className="h-5 w-5" /></span>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        onClick={() => handleEdit(role)}
                                                        className="h-8 w-8 p-0 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50"
                                                    >
                                                        <Edit2 className="h-3.5 w-3.5" />
                                                    </Button>
                                                    <Button 
                                                        variant="ghost" 
                                                        size="sm" 
                                                        onClick={() => {
                                                            if (window.confirm(t('common.confirmDelete', { defaultValue: 'Are you sure?' }))) {
                                                                deleteMutation.mutate(role.id);
                                                            }
                                                        }}
                                                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                    </Button>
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
