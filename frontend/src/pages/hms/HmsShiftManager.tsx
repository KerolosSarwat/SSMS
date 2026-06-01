import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '@/services/hmsService';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Play, ArrowRightLeft, CheckCircle, Info, Wallet, LogOut } from 'lucide-react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import api from '@/lib/api';

export default function HmsShiftManager() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [showOpenModal, setShowOpenModal] = useState(false);
    const [showHandoverModal, setShowHandoverModal] = useState(false);
    const [initialBalance, setInitialBalance] = useState(0);
    const [handoverNote, setHandoverNote] = useState('');
    const [targetAccountantId, setTargetAccountantId] = useState('');

    const { data: shift, isLoading, refetch } = useQuery({
        queryKey: ['currentShift'],
        queryFn: hmsService.getCurrentShift,
        retry: false
    });

    const { data: users = [] } = useQuery({
        queryKey: ['users'],
        queryFn: async () => {
            const res = await api.get('/admin/users');
            return res.data.filter((u: any) => u.role === 'ACCOUNTANT' || u.role === 'ADMINISTRATOR');
        }
    });

    const openShiftMutation = useMutation({
        mutationFn: hmsService.openShift,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentShift'] });
            setShowOpenModal(false);
            toast.success("Shift opened successfully");
        }
    });

    const handoverMutation = useMutation({
        mutationFn: (data: { id: number; payload: any }) => hmsService.handoverShift(data.id, data.payload),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['currentShift'] });
            setShowHandoverModal(false);
            toast.success("Shift handed over to accountant");
        }
    });

    if (isLoading) return <Loader2 className="animate-spin" />;

    return (
        <div className="space-y-6">
            <Card className="border-blue-100 bg-gradient-to-br from-blue-50 to-white">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-2xl text-blue-900 flex items-center gap-2">
                                <Wallet className="h-6 w-6" /> {t('shift.title', { defaultValue: 'Shift Management' })}
                            </CardTitle>
                            <CardDescription>
                                {shift ? t('shift.activeDescription', { defaultValue: 'You have an active session' }) : t('shift.noActiveDescription', { defaultValue: 'No active shift found. Please open one to start collecting payments.' })}
                            </CardDescription>
                        </div>
                        {shift && (
                            <Badge className="bg-emerald-100 text-emerald-700 border-emerald-200">
                                {t('shift.status.open', { defaultValue: 'ACTIVE' })}
                            </Badge>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    {!shift ? (
                        <div className="flex flex-col items-center py-8 text-center gap-4">
                            <Info className="h-12 w-12 text-blue-300" />
                            <p className="text-slate-600 max-w-sm">
                                opening a shift tracks all payments you collect and allows you to hand over the total to an accountant.
                            </p>
                            <Button onClick={() => setShowOpenModal(true)} className="gap-2">
                                <Play className="h-4 w-4" /> {t('shift.openNew', { defaultValue: 'Open New Shift' })}
                            </Button>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div className="p-4 rounded-xl bg-white border shadow-sm">
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{t('shift.initialBalance', { defaultValue: 'Initial Balance' })}</p>
                                <p className="text-2xl font-bold text-slate-800">{shift.initialBalance} جنيه</p>
                            </div>
                            <div className="p-4 rounded-xl bg-white border shadow-sm">
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{t('shift.collected', { defaultValue: 'Collected Today' })}</p>
                                <p className="text-2xl font-bold text-emerald-600">{shift.currentTotalCollected} جنيه</p>
                            </div>
                            <div className="flex flex-col justify-center gap-3">
                                <Button onClick={() => setShowHandoverModal(true)} className="w-full gap-2" variant="default">
                                    <ArrowRightLeft className="h-4 w-4" /> {t('shift.handover', { defaultValue: 'Hand Over Shift' })}
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Open Shift Modal */}
            <Dialog open={showOpenModal} onOpenChange={setShowOpenModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('shift.openTitle', { defaultValue: 'Open New Shift' })}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4">
                        <div className="space-y-2">
                            <Label>{t('shift.initialBalanceLabel', { defaultValue: 'Initial Cash in Drawer' })}</Label>
                            <Input 
                                type="number" 
                                value={initialBalance} 
                                onChange={(e) => setInitialBalance(Number(e.target.value))}
                                placeholder="0.00"
                            />
                        </div>
                        <div className="space-y-2">
                            <Label>{t('shift.notes', { defaultValue: 'Notes (Optional)' })}</Label>
                            <Textarea placeholder="Morning shift..." />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button variant="ghost" onClick={() => setShowOpenModal(false)}>{t('common.cancel')}</Button>
                        <Button onClick={() => openShiftMutation.mutate({ initialBalance })}>{t('shift.confirmOpen', { defaultValue: 'Start Shift' })}</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            {/* Handover Modal */}
            <Dialog open={showHandoverModal} onOpenChange={setShowHandoverModal}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t('shift.handoverTitle', { defaultValue: 'Hand Over to Accountant' })}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-4 py-4 text-sm text-slate-600">
                        <p>{t('shift.handoverSummary', { defaultValue: 'You are handing over a total of' })} <span className="font-bold text-slate-900">{shift?.currentTotalCollected} جنيه</span></p>
                        
                        <div className="space-y-2">
                            <Label>{t('shift.targetAccountant', { defaultValue: 'Accountant' })}</Label>
                            <Select onValueChange={setTargetAccountantId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Select accountant" />
                                </SelectTrigger>
                                <SelectContent>
                                    {users.map((u: any) => (
                                        <SelectItem key={u.id} value={u.id.toString()}>{u.username}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="space-y-2">
                            <Label>{t('shift.handoverNotes', { defaultValue: 'Handover Notes' })}</Label>
                            <Textarea 
                                value={handoverNote} 
                                onChange={(e) => setHandoverNote(e.target.value)}
                                placeholder="All cash accounted for..." 
                            />
                        </div>
                    </div>
                    <DialogFooter>
                        <Button onClick={() => handoverMutation.mutate({ 
                            id: shift.id, 
                            payload: { handedOverToId: parseInt(targetAccountantId), notes: handoverNote } 
                        })}>
                            {t('shift.confirmHandover', { defaultValue: 'Confirm Handover' })}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    );
}
