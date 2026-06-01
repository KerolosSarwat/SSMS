import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hmsService } from '../services/hmsService';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle 
} from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { 
    Select, 
    SelectContent, 
    SelectItem, 
    SelectTrigger, 
    SelectValue 
} from './ui/select';
import { Loader2, Trash2, Plus, Percent, Wallet } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    service: any;
    open: boolean;
    onClose: () => void;
}

export default function HmsServiceRuleModal({ service, open, onClose }: Props) {
    const queryClient = useQueryClient();
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
    const [revenueType, setRevenueType] = useState<'FIXED' | 'PERCENTAGE'>('PERCENTAGE');
    const [amount, setAmount] = useState<string>('');

    const { data: rules, isLoading: loadingRules } = useQuery({
        queryKey: ['hms-service-rules', service?.id],
        queryFn: () => hmsService.getHmsServiceRules(service.id),
        enabled: !!service?.id
    });

    const { data: doctors } = useQuery({
        queryKey: ['clinic-doctors'],
        queryFn: hmsService.getClinicDoctors
    });

    const createRuleMutation = useMutation({
        mutationFn: (data: any) => hmsService.createHmsServiceRule(service.id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-service-rules', service.id] });
            setSelectedDoctorId('');
            setAmount('');
            toast.success("Rule added successfully");
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.error || "Failed to add rule");
        }
    });

    const deleteRuleMutation = useMutation({
        mutationFn: hmsService.deleteHmsServiceRule,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-service-rules', service.id] });
            toast.success("Rule removed");
        }
    });

    const handleAddRule = () => {
        if (!selectedDoctorId || !amount) {
            toast.error("Please select a doctor and enter an amount");
            return;
        }
        createRuleMutation.mutate({
            doctorId: Number(selectedDoctorId),
            revenueType,
            amount: Number(amount)
        });
    };

    if (!service) return null;

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[600px] overflow-hidden flex flex-col max-h-[90vh]">
                <DialogHeader className="p-6 border-b bg-slate-50">
                    <DialogTitle className="flex flex-col gap-1">
                        <span className="text-blue-600 font-black text-sm uppercase tracking-widest">Revenue Sharing Rules</span>
                        <span className="text-2xl font-black text-slate-800 tracking-tighter">{service.name}</span>
                        <span className="text-xs text-slate-400 font-bold uppercase">Base Price: {Number(service.basePrice).toLocaleString()} EGP</span>
                    </DialogTitle>
                </DialogHeader>

                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {/* New Rule Form */}
                    <div className="bg-blue-50/50 p-4 rounded-2xl border border-blue-100 grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                        <div className="md:col-span-1.5 space-y-2">
                            <Label className="text-[10px] uppercase font-black text-blue-800">Doctor</Label>
                            <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                                <SelectTrigger className="bg-white border-blue-200">
                                    <SelectValue placeholder="Select Doctor" />
                                </SelectTrigger>
                                <SelectContent>
                                    {doctors?.map((d: any) => (
                                        <SelectItem key={d.id} value={d.id.toString()}>{d.name}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-black text-blue-800">Type</Label>
                            <div className="flex bg-white p-1 rounded-lg border border-blue-200">
                                <button 
                                    className={`flex-1 py-1 px-2 rounded-md transition-all flex items-center justify-center ${revenueType === 'PERCENTAGE' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-600 hover:bg-blue-50'}`}
                                    onClick={() => setRevenueType('PERCENTAGE')}
                                >
                                    <Percent className="h-4 w-4" />
                                </button>
                                <button 
                                    className={`flex-1 py-1 px-2 rounded-md transition-all flex items-center justify-center ${revenueType === 'FIXED' ? 'bg-blue-600 text-white shadow-sm' : 'text-blue-600 hover:bg-blue-50'}`}
                                    onClick={() => setRevenueType('FIXED')}
                                >
                                    <Wallet className="h-4 w-4" />
                                </button>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label className="text-[10px] uppercase font-black text-blue-800">Amount ({revenueType === 'PERCENTAGE' ? '%' : 'EGP'})</Label>
                            <Input 
                                type="number" 
                                className="bg-white border-blue-200" 
                                value={amount} 
                                onChange={(e) => setAmount(e.target.value)} 
                                placeholder="Value"
                            />
                        </div>
                        <Button 
                            className="bg-blue-600 hover:bg-blue-700 w-full" 
                            onClick={handleAddRule}
                            disabled={createRuleMutation.isPending}
                        >
                            {createRuleMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                        </Button>
                    </div>

                    {/* Rules List */}
                    <div className="space-y-3">
                        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-1">Active Rules ({rules?.length || 0})</h4>
                        {loadingRules ? (
                            <div className="flex justify-center py-8"><Loader2 className="h-8 w-8 animate-spin text-slate-300" /></div>
                        ) : rules?.length === 0 ? (
                            <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-2xl text-slate-300 text-sm italic">
                                No specific doctor rules defined for this service.
                            </div>
                        ) : (
                            <div className="divide-y border rounded-2xl overflow-hidden">
                                {rules.map((rule: any) => (
                                    <div key={rule.id} className="p-4 flex items-center justify-between hover:bg-slate-50 transition-colors">
                                        <div className="flex items-center gap-3">
                                            <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-black text-sm">
                                                {rule.doctor.name.substring(0, 2).toUpperCase()}
                                            </div>
                                            <div>
                                                <p className="font-bold text-slate-800">{rule.doctor.name}</p>
                                                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">{rule.doctor.specialization || 'Consultant'}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-4">
                                            <div className="text-right">
                                                <p className="font-black text-slate-900">
                                                    {rule.revenueType === 'PERCENTAGE' ? `${rule.amount}%` : `${Number(rule.amount).toLocaleString()} EGP`}
                                                </p>
                                                <p className="text-[10px] text-blue-600 font-bold uppercase">DOCTOR SHARE</p>
                                            </div>
                                            <Button 
                                                variant="ghost" 
                                                size="icon" 
                                                className="text-slate-300 hover:text-red-600 h-8 w-8"
                                                onClick={() => {
                                                    if (confirm("Delete this rule?")) deleteRuleMutation.mutate(rule.id);
                                                }}
                                            >
                                                <Trash2 className="h-4 w-4" />
                                            </Button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>

                <div className="p-6 bg-slate-50 border-t flex justify-end">
                    <Button variant="outline" className="px-8 font-bold" onClick={onClose}>Done</Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}
