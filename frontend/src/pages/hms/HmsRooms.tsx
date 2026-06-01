import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { DoorOpen, Plus, Pencil, Trash2, CheckCircle, Loader2, AlertCircle } from 'lucide-react';

const emptyForm = { ward: '', roomNumber: '', capacity: 1 };

export default function HmsRooms() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();

    const [showForm, setShowForm] = useState(false);
    const [editingKey, setEditingKey] = useState<{ ward: string; roomNumber: string } | null>(null);
    const [form, setForm] = useState(emptyForm);
    const [filterWard, setFilterWard] = useState('all');
    const [error, setError] = useState('');

    const { data: rooms = [], isLoading } = useQuery({
        queryKey: ['rooms'],
        queryFn: hmsService.getRooms,
    });

    const mutateCreate = useMutation({
        mutationFn: hmsService.createHmsRoom,
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['rooms'] }); cancelForm(); },
        onError: (e: any) => setError(e.response?.data?.error || t('common.error.generic'))
    });

    const mutateUpdate = useMutation({
        mutationFn: ({ ward, roomNumber, data }: any) => hmsService.updateHmsRoom(ward, roomNumber, data),
        onSuccess: () => { queryClient.invalidateQueries({ queryKey: ['rooms'] }); cancelForm(); },
        onError: (e: any) => setError(e.response?.data?.error || t('common.error.generic'))
    });

    const mutateDelete = useMutation({
        mutationFn: ({ ward, roomNumber }: any) => hmsService.deleteHmsRoom(ward, roomNumber),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ['rooms'] }),
        onError: (e: any) => alert(e.response?.data?.error || t('rooms.deleteError'))
    });

    const wards = Array.from(new Set(rooms.map((r: any) => r.ward)));
    const filtered = filterWard === 'all' ? rooms : rooms.filter((r: any) => r.ward === filterWard);

    const cancelForm = () => { setForm(emptyForm); setEditingKey(null); setShowForm(false); setError(''); };

    const startEdit = (room: any) => {
        setForm({ ward: room.ward, roomNumber: room.roomNumber, capacity: room.totalBeds });
        setEditingKey({ ward: room.ward, roomNumber: room.roomNumber });
        setShowForm(true);
        setError('');
    };

    const handleSubmit = () => {
        setError('');
        if (!form.ward.trim() || !form.roomNumber.trim()) {
            setError(t('rooms.errorRequired'));
            return;
        }
        if (editingKey) {
            mutateUpdate.mutate({
                ward: editingKey.ward,
                roomNumber: editingKey.roomNumber,
                data: {
                    capacity: form.capacity,
                    newWard: form.ward !== editingKey.ward ? form.ward : undefined,
                    newRoomNumber: form.roomNumber !== editingKey.roomNumber ? form.roomNumber : undefined
                }
            });
        } else {
            mutateCreate.mutate({ ward: form.ward, roomNumber: form.roomNumber, capacity: form.capacity });
        }
    };

    const isPending = mutateCreate.isPending || mutateUpdate.isPending;

    const statusColor = (r: any) => {
        if (r.availableBeds === 0) return 'border-l-red-500';
        if (r.availableBeds === r.totalBeds) return 'border-l-green-500';
        return 'border-l-amber-500';
    };

    const capacityPct = (r: any) => Math.round(((r.totalBeds - r.availableBeds) / r.totalBeds) * 100);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <DoorOpen className="h-7 w-7 text-blue-600" />
                    <h1 className="text-2xl font-bold text-slate-800">{t('rooms.title')}</h1>
                </div>
                {!showForm && (
                    <Button onClick={() => { setShowForm(true); setError(''); }} className="gap-2">
                        <Plus className="h-4 w-4" />
                        {t('rooms.addNew')}
                    </Button>
                )}
            </div>

            {/* Form */}
            {showForm && (
                <Card className="border-2 border-blue-200 shadow-md">
                    <CardHeader className="pb-3 border-b bg-blue-50">
                        <CardTitle className="text-base">
                            {editingKey ? t('rooms.editRoom') : t('rooms.newRoom')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-4 space-y-4">
                        <div className="grid sm:grid-cols-3 gap-4">
                            {/* Ward */}
                            <div>
                                <label className="text-sm font-semibold mb-1 block">{t('rooms.ward')} *</label>
                                <input
                                    type="text"
                                    list="ward-options"
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                    placeholder={t('rooms.wardPlaceholder')}
                                    value={form.ward}
                                    onChange={e => setForm(f => ({ ...f, ward: e.target.value }))}
                                />
                                <datalist id="ward-options">
                                    {wards.map((w: any) => <option key={w} value={w} />)}
                                </datalist>
                            </div>

                            {/* Room Number */}
                            <div>
                                <label className="text-sm font-semibold mb-1 block">{t('rooms.roomNumber')} *</label>
                                <input
                                    type="text"
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                    placeholder={t('rooms.roomNumberPlaceholder')}
                                    value={form.roomNumber}
                                    onChange={e => setForm(f => ({ ...f, roomNumber: e.target.value }))}
                                />
                            </div>

                            {/* Capacity */}
                            <div>
                                <label className="text-sm font-semibold mb-1 block">{t('rooms.capacity')} *</label>
                                <input
                                    type="number"
                                    min={1}
                                    max={20}
                                    className="w-full border p-2 rounded focus:ring-2 focus:ring-blue-300 outline-none"
                                    value={form.capacity}
                                    onChange={e => setForm(f => ({ ...f, capacity: Math.max(1, Number(e.target.value)) }))}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-2 rounded">
                                <AlertCircle className="h-4 w-4 shrink-0" /> {error}
                            </div>
                        )}

                        <div className="flex gap-3 justify-end">
                            <Button variant="outline" onClick={cancelForm}>{t('common.cancel')}</Button>
                            <Button onClick={handleSubmit} disabled={isPending} className="gap-2">
                                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                {editingKey ? t('common.save') : t('rooms.create')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Ward Filter */}
            {!isLoading && rooms.length > 0 && (
                <div className="flex gap-2 flex-wrap">
                    {['all', ...wards].map((w: any) => (
                        <button
                            key={w}
                            onClick={() => setFilterWard(w)}
                            className={`px-3 py-1.5 rounded-full text-sm font-medium border transition ${filterWard === w ? 'bg-blue-600 text-white border-blue-600' : 'bg-white text-slate-600 border-slate-200 hover:border-blue-300'}`}
                        >
                            {w === 'all' ? t('hms.bedMap.allWards') : w}
                        </button>
                    ))}
                </div>
            )}

            {/* Rooms Grid */}
            {isLoading ? (
                <div className="flex justify-center py-20"><Loader2 className="h-8 w-8 animate-spin text-blue-500" /></div>
            ) : filtered.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <DoorOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">{t('rooms.empty')}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filtered.map((room: any) => (
                        <Card key={`${room.ward}::${room.roomNumber}`} className={`overflow-hidden border-l-4 hover:shadow-lg transition-all ${statusColor(room)}`}>
                            <CardContent className="p-0">
                                {/* Room header */}
                                <div className="px-4 pt-4 pb-2 flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <DoorOpen className="h-5 w-5 text-slate-500" />
                                            <span className="font-bold text-lg text-slate-800">{t('hms.bedMap.room')} {room.roomNumber}</span>
                                        </div>
                                        <span className="text-xs text-slate-400 ml-7">{room.ward}</span>
                                    </div>
                                    <div className="flex gap-1">
                                        <button
                                            onClick={() => startEdit(room)}
                                            className="p-1.5 rounded hover:bg-blue-50 text-blue-500 transition"
                                            title={t('common.edit')}
                                        >
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => {
                                                if (confirm(t('rooms.confirmDelete'))) {
                                                    mutateDelete.mutate({ ward: room.ward, roomNumber: room.roomNumber });
                                                }
                                            }}
                                            disabled={mutateDelete.isPending}
                                            className="p-1.5 rounded hover:bg-red-50 text-red-400 transition disabled:opacity-40"
                                            title={t('common.deactivate')}
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </div>

                                {/* Capacity bar */}
                                <div className="px-4 pb-4 space-y-3">
                                    <div className="flex justify-between text-xs text-slate-500 font-medium">
                                        <span>{t('rooms.capacity')}: {room.totalBeds - room.availableBeds}/{room.totalBeds}</span>
                                        <span>{capacityPct(room)}%</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${capacityPct(room) >= 100 ? 'bg-red-500' : capacityPct(room) >= 60 ? 'bg-amber-500' : 'bg-green-500'}`}
                                            style={{ width: `${capacityPct(room)}%` }}
                                        />
                                    </div>
                                    <div className="grid grid-cols-3 gap-1 text-center">
                                        <div className="bg-green-50 rounded p-1.5">
                                            <div className="text-green-700 font-bold text-lg">{room.availableBeds}</div>
                                            <div className="text-green-600 text-[10px]">{t('hms.bedMap.free')}</div>
                                        </div>
                                        <div className="bg-red-50 rounded p-1.5">
                                            <div className="text-red-700 font-bold text-lg">{room.totalBeds - room.availableBeds - (room.cleaning || 0)}</div>
                                            <div className="text-red-600 text-[10px]">{t('hms.bedMap.occupied')}</div>
                                        </div>
                                        <div className="bg-slate-50 rounded p-1.5">
                                            <div className="text-slate-700 font-bold text-lg">{room.totalBeds}</div>
                                            <div className="text-slate-500 text-[10px]">{t('rooms.beds')}</div>
                                        </div>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
