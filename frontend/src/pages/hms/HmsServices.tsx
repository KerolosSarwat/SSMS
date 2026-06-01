import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { toast } from 'sonner';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Zap, Plus, Pencil, Trash2, CheckCircle, ListFilter, Users } from 'lucide-react';
import HmsServiceRuleModal from '../../components/HmsServiceRuleModal';

const emptyForm = { name: '', category: 'SERVICE', basePrice: '' };

export default function HmsServices() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);
    const [selectedServiceForRules, setSelectedServiceForRules] = useState<any>(null);

    const { data: services = [], isLoading } = useQuery({
        queryKey: ['hmsServices'],
        queryFn: hmsService.getHmsServices,
    });

    const mutateCreate = useMutation({
        mutationFn: (data: any) => hmsService.createHmsService(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hmsServices'] });
            setForm(emptyForm);
            setShowForm(false);
            toast.success("Service created successfully");
        },
        onError: () => toast.error("Failed to create service")
    });

    const mutateUpdate = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => hmsService.updateHmsService(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hmsServices'] });
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
            toast.success("Service updated successfully");
        },
        onError: () => toast.error("Failed to update service")
    });

    const mutateDelete = useMutation({
        mutationFn: (id: number) => hmsService.deleteHmsService(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hmsServices'] });
            toast.success("Service removed");
        },
        onError: () => toast.error("Failed to remove service")
    });

    const handleSubmit = () => {
        if (!form.name.trim() || !form.basePrice) return;
        const payload = {
            name: form.name,
            category: form.category,
            basePrice: Number(form.basePrice)
        };
        if (editingId) {
            mutateUpdate.mutate({ id: editingId, data: payload });
        } else {
            mutateCreate.mutate(payload);
        }
    };

    const startEdit = (service: any) => {
        setForm({
            name: service.name,
            category: service.category,
            basePrice: String(service.basePrice)
        });
        setEditingId(service.id);
        setShowForm(true);
    };

    const cancelForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const isPending = mutateCreate.isPending || mutateUpdate.isPending;

    const categories = [
        { value: 'ACCOMMODATION', label: t('hms.chargeCategories.ACCOMMODATION') },
        { value: 'SERVICE', label: t('hms.chargeCategories.SERVICE') },
        { value: 'CONSUMABLE', label: t('hms.chargeCategories.CONSUMABLE') },
        { value: 'OTHER', label: t('hms.chargeCategories.OTHER') }
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Zap className="h-7 w-7 text-indigo-600" />
                    <h1 className="text-2xl font-bold text-slate-800">{t('hms.services.title')}</h1>
                </div>
                {!showForm && (
                    <Button onClick={() => setShowForm(true)} className="gap-2 bg-indigo-600 hover:bg-indigo-700">
                        <Plus className="h-4 w-4" />
                        {t('hms.services.addNew')}
                    </Button>
                )}
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <Card className="border-2 border-indigo-200 shadow-lg">
                    <CardHeader className="pb-3 border-b bg-indigo-50">
                        <CardTitle className="text-base font-bold flex items-center gap-2">
                            <Plus className="h-4 w-4 text-indigo-600" />
                            {editingId ? t('hms.services.editService') : t('hms.services.newService')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 grid sm:grid-cols-3 gap-6">
                        <div className="sm:col-span-2">
                            <label className="text-sm font-bold text-slate-700 mb-1.5 block">{t('hms.services.name')} *</label>
                            <input
                                type="text"
                                className="w-full border-2 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none transition-all"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                                placeholder="e.g. Laboratory - CBC"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-bold text-slate-700 mb-1.5 block">{t('hms.services.category')} *</label>
                            <select
                                className="w-full border-2 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none transition-all"
                                value={form.category}
                                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                            >
                                {categories.map(c => (
                                    <option key={c.value} value={c.value}>{c.label}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-bold text-slate-700 mb-1.5 block">{t('hms.services.basePrice')} (EGP) *</label>
                            <input
                                type="number"
                                min="0"
                                className="w-full border-2 p-2.5 rounded-lg focus:ring-2 focus:ring-indigo-300 outline-none transition-all"
                                value={form.basePrice}
                                onChange={e => setForm(f => ({ ...f, basePrice: e.target.value }))}
                                placeholder="0.00"
                            />
                        </div>
                        <div className="sm:col-span-2 flex gap-3 justify-end items-end">
                            <Button variant="outline" onClick={cancelForm} className="h-11 px-6">{t('common.cancel')}</Button>
                            <Button onClick={handleSubmit} disabled={isPending} className="h-11 px-8 gap-2 bg-indigo-600 hover:bg-indigo-700">
                                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                {editingId ? t('common.save') : t('hms.services.create')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* List Table */}
            <Card className="shadow-sm border-slate-200 overflow-hidden">
                <CardHeader className="bg-slate-50 border-b py-3 px-4">
                    <div className="flex items-center justify-between">
                        <CardTitle className="text-sm font-bold text-slate-600 uppercase tracking-wider flex items-center gap-2">
                            <ListFilter className="h-4 w-4" />
                            {t('hms.services.list')}
                        </CardTitle>
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex justify-center p-12">
                            <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
                        </div>
                    ) : services.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Zap className="h-16 w-16 mx-auto mb-4 opacity-10" />
                            <p className="text-lg font-medium">{t('hms.services.empty')}</p>
                            <p className="text-sm opacity-60 mt-1">Start by adding your hospital's lab tests, rays, or accommodation types.</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead>
                                    <tr className="border-b bg-slate-50/50">
                                        <th className="p-4 font-bold text-slate-600">{t('hms.services.name')}</th>
                                        <th className="p-4 font-bold text-slate-600">{t('hms.services.category')}</th>
                                        <th className="p-4 font-bold text-slate-600">{t('hms.services.basePrice')}</th>
                                        <th className="p-4 font-bold text-slate-600 text-right">{t('common.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y">
                                    {services.map((svc: any) => (
                                        <tr key={svc.id} className="hover:bg-indigo-50/30 transition-colors">
                                            <td className="p-4 font-bold text-slate-800">{svc.name}</td>
                                            <td className="p-4 text-xs font-black uppercase tracking-widest text-indigo-600 bg-indigo-50 rounded-md inline-block mt-4 ml-4 px-2.5 py-1 border border-indigo-100 italic">{svc.category}</td>
                                            <td className="p-4 font-bold text-slate-700">{Number(svc.basePrice).toLocaleString()} ج.م</td>
                                            <td className="p-4 text-right">
                                                <div className="flex gap-2 justify-end">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-slate-500 hover:text-indigo-600 hover:bg-indigo-50"
                                                        onClick={() => startEdit(svc)}
                                                    >
                                                        <Pencil className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-slate-500 hover:text-blue-600 hover:bg-blue-50"
                                                        onClick={() => setSelectedServiceForRules(svc)}
                                                        title="Revenue Sharing Rules"
                                                    >
                                                        <Users className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        className="h-8 w-8 p-0 text-slate-400 hover:text-red-600 hover:bg-red-50"
                                                        onClick={() => {
                                                            if (confirm(t('common.confirmDelete'))) {
                                                                mutateDelete.mutate(svc.id);
                                                            }
                                                        }}
                                                        disabled={mutateDelete.isPending}
                                                    >
                                                        <Trash2 className="h-4 w-4" />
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

            {/* Rules Modal */}
            <HmsServiceRuleModal 
                service={selectedServiceForRules}
                open={!!selectedServiceForRules}
                onClose={() => setSelectedServiceForRules(null)}
            />
        </div>
    );
}
