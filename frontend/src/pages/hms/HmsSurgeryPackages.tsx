import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Package, Plus, Pencil, Trash2, CheckCircle } from 'lucide-react';

const emptyForm = { name: '', description: '', price: '', doctorFee: '', surgeryType: 'General' };

export default function HmsSurgeryPackages() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [form, setForm] = useState(emptyForm);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [showForm, setShowForm] = useState(false);

    const { data: packages = [], isLoading } = useQuery({
        queryKey: ['packages'],
        queryFn: hmsService.getSurgeryPackages,
    });

    const mutateCreate = useMutation({
        mutationFn: (data: any) => hmsService.createSurgeryPackage(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['packages'] });
            setForm(emptyForm);
            setShowForm(false);
        },
    });

    const mutateUpdate = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => hmsService.updateSurgeryPackage(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['packages'] });
            setForm(emptyForm);
            setEditingId(null);
            setShowForm(false);
        },
    });

    const mutateDelete = useMutation({
        mutationFn: (id: number) => hmsService.deleteSurgeryPackage(id),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['packages'] }),
    });

    const handleSubmit = () => {
        if (!form.name.trim() || !form.price) return;
        const payload = {
            name: form.name,
            description: form.description || undefined,
            price: Number(form.price),
            doctorFee: form.doctorFee ? Number(form.doctorFee) : 0,
            surgeryType: form.surgeryType || 'General',
        };
        if (editingId) {
            mutateUpdate.mutate({ id: editingId, data: payload });
        } else {
            mutateCreate.mutate(payload);
        }
    };

    const startEdit = (pkg: any) => {
        setForm({
            name: pkg.name,
            description: pkg.description || '',
            price: String(pkg.price),
            doctorFee: String(pkg.doctorFee || ''),
            surgeryType: pkg.surgeryType || 'General',
        });
        setEditingId(pkg.id);
        setShowForm(true);
    };

    const cancelForm = () => {
        setForm(emptyForm);
        setEditingId(null);
        setShowForm(false);
    };

    const isPending = mutateCreate.isPending || mutateUpdate.isPending;

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <Package className="h-7 w-7 text-blue-600" />
                    <h1 className="text-2xl font-bold text-slate-800">{t('hms.packages.title')}</h1>
                </div>
                {!showForm && (
                    <Button onClick={() => setShowForm(true)} className="gap-2">
                        <Plus className="h-4 w-4" />
                        {t('hms.packages.addNew')}
                    </Button>
                )}
            </div>

            {/* Add / Edit Form */}
            {showForm && (
                <Card className="border-2 border-blue-200 shadow-md">
                    <CardHeader className="pb-3 border-b bg-blue-50">
                        <CardTitle className="text-base">
                            {editingId ? t('hms.packages.editPackage') : t('hms.packages.newPackage')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 grid sm:grid-cols-2 gap-4">
                        <div className="sm:col-span-2">
                            <label className="text-sm font-semibold mb-1 block">{t('hms.packages.name')} *</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                value={form.name}
                                onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
                            />
                        </div>
                        <div className="sm:col-span-2">
                            <label className="text-sm font-semibold mb-1 block">{t('hms.packages.description')}</label>
                            <textarea
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none resize-none"
                                rows={2}
                                value={form.description}
                                onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1 block">{t('hms.packages.price')} (EGP) *</label>
                            <input
                                type="number"
                                min="0"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                value={form.price}
                                onChange={e => setForm(f => ({ ...f, price: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1 block">{t('hms.packages.doctorFee')} (EGP)</label>
                            <input
                                type="number"
                                min="0"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                placeholder="0"
                                value={form.doctorFee}
                                onChange={e => setForm(f => ({ ...f, doctorFee: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1 block">{t('hms.packages.type')} *</label>
                            <input
                                type="text"
                                className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                placeholder={t('hms.packages.typePlaceholder')}
                                value={form.surgeryType}
                                onChange={e => setForm(f => ({ ...f, surgeryType: e.target.value }))}
                            />
                        </div>
                        <div className="sm:col-span-2 flex gap-3 justify-end">
                            <Button variant="outline" onClick={cancelForm}>{t('common.cancel')}</Button>
                            <Button onClick={handleSubmit} disabled={isPending} className="gap-2">
                                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                {editingId ? t('common.save') : t('hms.packages.create')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Packages Table */}
            <Card>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex justify-center p-10">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
                        </div>
                    ) : packages.length === 0 ? (
                        <div className="text-center py-16 text-slate-400">
                            <Package className="h-12 w-12 mx-auto mb-3 opacity-30" />
                            <p className="font-medium">{t('hms.packages.empty')}</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead>
                                    <tr className="border-b bg-slate-50">
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.name')}</th>
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.type')}</th>
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.description')}</th>
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.price')}</th>
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.doctorFee')}</th>
                                        <th className="p-4 font-semibold text-slate-600">{t('hms.packages.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {packages.map((pkg: any) => (
                                        <tr key={pkg.id} className="border-b hover:bg-slate-50 transition">
                                            <td className="p-4 font-bold text-slate-800">{pkg.name}</td>
                                            <td className="p-4 text-xs font-bold uppercase tracking-wider text-blue-600 bg-blue-50/50 rounded-full inline-block mt-3 px-2 py-1">{pkg.surgeryType}</td>
                                            <td className="p-4 text-slate-500 max-w-xs truncate">{pkg.description || '—'}</td>
                                            <td className="p-4 font-bold text-blue-700">{Number(pkg.price).toLocaleString()} EGP</td>
                                            <td className="p-4 text-slate-600">{Number(pkg.doctorFee || 0).toLocaleString()} EGP</td>
                                            <td className="p-4">
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1"
                                                        onClick={() => startEdit(pkg)}
                                                    >
                                                        <Pencil className="h-3 w-3" />
                                                        {t('common.edit')}
                                                    </Button>
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        className="gap-1 text-red-600 hover:bg-red-50 border-red-200"
                                                        onClick={() => {
                                                            if (confirm(t('hms.packages.confirmDelete'))) {
                                                                mutateDelete.mutate(pkg.id);
                                                            }
                                                        }}
                                                        disabled={mutateDelete.isPending}
                                                    >
                                                        <Trash2 className="h-3 w-3" />
                                                        {t('common.deactivate')}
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
