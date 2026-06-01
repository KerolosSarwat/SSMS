import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hmsService } from '../services/hmsService';
import { 
    Dialog, 
    DialogContent, 
    DialogHeader, 
    DialogTitle,
    DialogFooter 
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
import { Loader2, Calculator, Info } from 'lucide-react';
import { toast } from 'sonner';

interface Props {
    admissionId: number;
    open: boolean;
    onClose: () => void;
}

export default function HmsServiceChargeModal({ admissionId, open, onClose }: Props) {
    const queryClient = useQueryClient();
    const [selectedServiceId, setSelectedServiceId] = useState<string>('');
    const [selectedDoctorId, setSelectedDoctorId] = useState<string>('');
    const [quantity, setQuantity] = useState(1);
    const [priceOverride, setPriceOverride] = useState<string>('');
    const [note, setNote] = useState('');
    const [sharePreview, setSharePreview] = useState<{ amount: number, type: string } | null>(null);

    // Fetch Services
    const { data: services, isLoading: loadingServices } = useQuery({
        queryKey: ['hms-services'],
        queryFn: hmsService.getHmsServices
    });

    // Fetch Doctors
    const { data: doctors, isLoading: loadingDoctors } = useQuery({
        queryKey: ['clinic-doctors'],
        queryFn: hmsService.getClinicDoctors
    });

    // Fetch specific rule when both service and doctor are selected
    useEffect(() => {
        if (selectedServiceId && selectedDoctorId) {
            hmsService.getHmsServiceRules(Number(selectedServiceId)).then(rules => {
                const rule = rules.find((r: any) => r.doctorId === Number(selectedDoctorId));
                if (rule) {
                    setSharePreview({ amount: Number(rule.amount), type: rule.revenueType });
                } else {
                    setSharePreview(null);
                }
            }).catch(() => setSharePreview(null));
        } else {
            setSharePreview(null);
        }
    }, [selectedServiceId, selectedDoctorId]);

    const addChargeMutation = useMutation({
        mutationFn: (data: any) => hmsService.addAdmissionCharge(admissionId, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', admissionId.toString()] });
            queryClient.invalidateQueries({ queryKey: ['hms-admission-charges', admissionId.toString()] });
            toast.success("Service charge added successfully");
            onClose();
            reset();
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.error || "Failed to add charge");
        }
    });

    const reset = () => {
        setSelectedServiceId('');
        setSelectedDoctorId('');
        setQuantity(1);
        setPriceOverride('');
        setNote('');
    };

    const handleSumbit = () => {
        if (!selectedServiceId) {
            toast.error("Please select a service");
            return;
        }

        addChargeMutation.mutate({
            hmsServiceId: Number(selectedServiceId),
            performerDoctorId: selectedDoctorId ? Number(selectedDoctorId) : null,
            quantity,
            priceOverride: priceOverride ? Number(priceOverride) : null,
            note: note || null
        });
    };

    const selectedService = services?.find((s: any) => s.id === Number(selectedServiceId));
    const unitPrice = priceOverride ? Number(priceOverride) : (selectedService?.basePrice || 0);
    const totalAmount = unitPrice * quantity;

    let doctorEarnings = 0;
    if (sharePreview) {
        if (sharePreview.type === 'PERCENTAGE') {
            doctorEarnings = totalAmount * (sharePreview.amount / 100);
        } else {
            doctorEarnings = sharePreview.amount * quantity;
        }
    }

    return (
        <Dialog open={open} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[500px]">
                <DialogHeader>
                    <DialogTitle className="flex items-center gap-2">
                        <Calculator className="h-5 w-5 text-blue-600" />
                        Add Service Charge
                    </DialogTitle>
                </DialogHeader>

                <div className="grid gap-6 py-4">
                    <div className="space-y-2">
                        <Label>Service</Label>
                        <Select value={selectedServiceId} onValueChange={setSelectedServiceId}>
                            <SelectTrigger className="h-12">
                                <SelectValue placeholder="Select a service (e.g. Lab, Ray, Round)" />
                            </SelectTrigger>
                            <SelectContent>
                                {loadingServices ? (
                                    <div className="p-2 flex justify-center"><Loader2 className="h-4 w-4 animate-spin" /></div>
                                ) : (
                                    services?.map((s: any) => (
                                        <SelectItem key={s.id} value={s.id.toString()}>
                                            {s.name} - {Number(s.basePrice).toLocaleString()} EGP
                                        </SelectItem>
                                    ))
                                )}
                            </SelectContent>
                        </Select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                            <Label>Performer (Doctor)</Label>
                            <Select value={selectedDoctorId} onValueChange={setSelectedDoctorId}>
                                <SelectTrigger>
                                    <SelectValue placeholder="Optional Performer" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="0">None</SelectItem>
                                    {loadingDoctors ? (
                                        <div className="p-2 flex justify-center"><Loader2 className="h-4 w-4 animate-spin" /></div>
                                    ) : (
                                        doctors?.map((d: any) => (
                                            <SelectItem key={d.id} value={d.id.toString()}>
                                                {d.name}
                                            </SelectItem>
                                        ))
                                    )}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label>Quantity</Label>
                            <Input 
                                type="number" 
                                min={1} 
                                value={quantity} 
                                onChange={(e) => setQuantity(parseInt(e.target.value) || 1)} 
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <Label>Price Override (Optional)</Label>
                        <Input 
                            type="number" 
                            placeholder={selectedService ? `${Number(selectedService.basePrice).toLocaleString()} EGP` : "Enter price"}
                            value={priceOverride}
                            onChange={(e) => setPriceOverride(e.target.value)}
                        />
                        <p className="text-[10px] text-slate-400 italic">Leave empty to use base price.</p>
                    </div>

                    <div className="space-y-2">
                        <Label>Note</Label>
                        <Input 
                            placeholder="Add internal note..." 
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                        />
                    </div>

                    {/* Financial Summary */}
                    <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
                        <div className="flex justify-between items-center mb-2">
                            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total Charge</span>
                            <span className="text-lg font-black text-slate-900">{totalAmount.toLocaleString()} EGP</span>
                        </div>
                        
                        {sharePreview ? (
                            <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                                <span className="text-xs font-bold text-blue-600 uppercase flex items-center gap-1">
                                    <Info className="h-3 w-3" />
                                    Doctor Share
                                </span>
                                <span className="text-sm font-bold text-blue-800">
                                    {doctorEarnings.toLocaleString()} EGP ({sharePreview.type === 'PERCENTAGE' ? `${sharePreview.amount}%` : 'Fixed'})
                                </span>
                            </div>
                        ) : selectedDoctorId && selectedDoctorId !== "0" && (
                            <div className="pt-2 border-t border-slate-200">
                                <p className="text-[10px] text-slate-400 italic">No revenue rule found for this doctor/service combination.</p>
                            </div>
                        )}
                    </div>
                </div>

                <DialogFooter>
                    <Button variant="ghost" onClick={onClose}>Cancel</Button>
                    <Button 
                        className="bg-blue-600 hover:bg-blue-700 font-bold px-8 shadow-lg shadow-blue-100"
                        onClick={handleSumbit}
                        disabled={addChargeMutation.isPending || loadingServices}
                    >
                        {addChargeMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                        Record Service
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
