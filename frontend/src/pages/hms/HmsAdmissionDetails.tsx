import { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { useReactToPrint } from 'react-to-print';
import { useAuth } from '../../contexts/AuthContext';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Loader2, 
    ArrowLeft, 
    CreditCard, 
    Plus, 
    Printer, 
    Lock, 
    Activity,
    User,
    Bed,
    Calendar,
    AlertCircle,
    Package,
    Stethoscope,
    History,
    Edit2,
    X
} from 'lucide-react';
import { format } from 'date-fns';
import HmsPatientStatementPrint from '../../components/print/HmsPatientStatementPrint';
import HmsQuickChargePanel from '../../components/HmsQuickChargePanel';
import HmsServiceChargeModal from '../../components/HmsServiceChargeModal';
import MultiplePaymentForm from '../../components/hms/MultiplePaymentForm';
import { toast } from 'sonner';

export default function HmsAdmissionDetails() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { user } = useAuth();
    const queryClient = useQueryClient();
    const userRole = user?.role || 'RECEPTIONIST';
    const isReceptionist = userRole === 'RECEPTIONIST';
    const printRef = useRef<HTMLDivElement>(null);
    const handlePrint = useReactToPrint({
        contentRef: printRef,
        documentTitle: `Statement_${id}`
    });
    
    const [showChargePanel, setShowChargePanel] = useState(false);
    const [showServiceChargeModal, setShowServiceChargeModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [editingCharge, setEditingCharge] = useState<any>(null);
    const [voidingCharge, setVoidingCharge] = useState<any>(null);
    const [voidReason, setVoidReason] = useState('');
    const [editQuantity, setEditQuantity] = useState<number>(1);

    const { data: admission, isLoading, error } = useQuery({
        queryKey: ['hms-admission', id],
        queryFn: () => hmsService.getAdmissionDetails(Number(id)),
        enabled: !!id
    });

    const updateCharge = useMutation({
        mutationFn: ({ id, data }: { id: number, data: any }) => hmsService.updateExtraCharge(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', id] });
            setEditingCharge(null);
            toast.success("Charge updated successfully");
        }
    });

    const voidCharge = useMutation({
        mutationFn: ({ chargeId, reason }: { chargeId: number, reason: string }) => 
            hmsService.voidAdmissionCharge(Number(id), chargeId, reason),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', id] });
            setVoidingCharge(null);
            setVoidReason('');
            toast.success("Charge voided successfully");
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.error || "Failed to void charge");
        }
    });

    const dischargeMutation = useMutation({
        mutationFn: (id: number) => hmsService.dischargeAdmission(id),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', id] });
            queryClient.invalidateQueries({ queryKey: ['hms-admissions'] });
        }
    });

    if (isLoading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
        </div>
    );

    if (error || !admission) return (
        <div className="text-center py-20 text-slate-500">
            <AlertCircle className="h-16 w-16 mx-auto mb-4 opacity-20" />
            <p className="text-lg font-medium">{t('common.error')}</p>
            <Button variant="link" onClick={() => navigate(-1)} className="mt-2 text-blue-600">
                <ArrowLeft className="h-4 w-4 mr-2" /> {t('common.back')}
            </Button>
        </div>
    );

    const balance = Number(admission.totalAmount) - Number(admission.totalPaid);
    const balanceStatus = balance <= 0 ? 'bg-green-500' : balance < 5000 ? 'bg-yellow-500' : 'bg-red-500';

    return (
        <div className="space-y-6 max-w-7xl mx-auto">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <Button variant="outline" size="icon" onClick={() => navigate(-1)} className="rounded-full">
                        <ArrowLeft className="h-4 w-4" />
                    </Button>
                    <div>
                        <div className="flex items-center gap-2">
                            <h1 className="text-2xl font-bold text-slate-900">
                                {admission.patient.firstName} {admission.patient.lastName}
                            </h1>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider text-white ${balanceStatus}`}>
                                {balance <= 0 ? 'Cleared' : 'Due'}
                            </span>
                        </div>
                        <p className="text-sm text-slate-500 flex items-center gap-1.5">
                            <span className="font-mono text-xs font-bold text-blue-600 bg-blue-50 px-1.5 py-0.5 rounded">
                                {admission.admissionNumber}
                            </span>
                            <span className="text-slate-300">•</span>
                            {admission.admissionType} 
                        </p>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <Button variant="outline" className="gap-2" onClick={() => handlePrint()}>
                        <Printer className="h-4 w-4" />
                        {t('common.printStatement', { defaultValue: 'Statement' })}
                    </Button>
                    {!admission.isLocked && (
                        <Button 
                            variant="default" 
                            className="bg-blue-600 hover:bg-blue-700 gap-2 shadow-lg shadow-blue-100"
                            onClick={() => {
                                if (confirm('Are you sure you want to close this account? This will lock the record and release the bed.')) {
                                    dischargeMutation.mutate(admission.id);
                                }
                            }}
                            disabled={dischargeMutation.isPending}
                        >
                            <Lock className="h-4 w-4" />
                            {t('hms.details.discharge', { defaultValue: 'Discharge & Lock' })}
                        </Button>
                    )}
                    {admission.isLocked && (
                        <div className="flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg text-slate-500 text-xs font-bold uppercase">
                            <Lock className="h-3 w-3" />
                            Account Closed
                        </div>
                    )}
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Content: Financial Breakdown */}
                <div className="lg:col-span-2 space-y-6">
                    {/* Stats Grid */}
                    {!isReceptionist && (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            <Card className="border-none shadow-sm bg-gradient-to-br from-blue-600 to-blue-700 text-white">
                                <CardContent className="p-6">
                                    <p className="text-blue-100 text-xs font-bold uppercase tracking-wider mb-1">Total Charges</p>
                                    <h3 className="text-2xl font-black">{Number(admission.totalAmount).toLocaleString()} EGP</h3>
                                </CardContent>
                            </Card>
                            <Card className="border-none shadow-sm bg-white">
                                <CardContent className="p-6">
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Total Paid</p>
                                    <h3 className="text-2xl font-black text-green-600">{Number(admission.totalPaid).toLocaleString()} EGP</h3>
                                </CardContent>
                            </Card>
                            <Card className="border-none shadow-sm bg-white">
                                <CardContent className="p-6">
                                    <p className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Net Balance</p>
                                    <h3 className={`text-2xl font-black ${balance > 0 ? 'text-red-600' : 'text-slate-900'}`}>
                                        {balance.toLocaleString()} EGP
                                    </h3>
                                </CardContent>
                            </Card>
                        </div>
                    )}

                    {/* Detailed Groups */}
                    {!isReceptionist && (
                        <Card className="border-slate-200 shadow-sm overflow-hidden">
                        <CardHeader className="bg-slate-50/50 border-b py-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <Activity className="h-4 w-4 text-blue-600" />
                                    Detailed Account Statement
                                </CardTitle>
                                {!admission.isLocked && (
                                    <div className="flex items-center gap-2">
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="text-blue-600 hover:text-blue-700 h-8 gap-1 font-bold text-xs uppercase"
                                            onClick={() => setShowServiceChargeModal(true)}
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Professional Service
                                        </Button>
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="text-slate-500 hover:text-slate-700 h-8 gap-1 font-bold text-xs uppercase"
                                            onClick={() => setShowChargePanel(true)}
                                        >
                                            <Plus className="h-3.5 w-3.5" />
                                            Quick Charge
                                        </Button>
                                    </div>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <div className="divide-y divide-slate-100">
                                {admission.extraCharges.length === 0 ? (
                                    <div className="p-12 text-center text-slate-400 italic text-sm">
                                        No itemized charges recorded yet.
                                    </div>
                                ) : (
                                    admission.extraCharges.map((charge: any) => (
                                        <div key={charge.id} className={`p-4 hover:bg-slate-50/50 transition-colors flex items-center justify-between group ${charge.isVoided ? 'bg-slate-50 opacity-60' : ''}`}>
                                            <div className="flex items-start gap-3">
                                                <div className="mt-1 bg-slate-100 p-2 rounded-lg">
                                                    {charge.category === 'CONSUMABLE' ? <Package className="h-4 w-4 text-blue-600" /> : <Stethoscope className="h-4 w-4 text-slate-400" />}
                                                </div>
                                                <div>
                                                    <div className="flex items-center gap-2">
                                                        <p className={`font-bold ${charge.isVoided ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{charge.description}</p>
                                                        {charge.isVoided && <span className="text-[10px] bg-red-100 text-red-600 px-1.5 py-0.5 rounded font-black uppercase tracking-tighter">Voided</span>}
                                                        <span className="text-[9px] bg-slate-100 px-1 rounded text-slate-400 font-mono">#{charge.id}</span>
                                                    </div>
                                                    <p className="text-[10px] text-slate-400 font-mono">
                                                        {format(new Date(charge.createdAt), 'MMM dd, HH:mm')} • {charge.quantity} units @ {Number(charge.amount).toLocaleString()} EGP
                                                    </p>
                                                    {charge.performerDoctor && (
                                                        <p className="text-[10px] text-blue-600 font-bold uppercase mt-0.5">
                                                            Pfm: {charge.performerDoctor.name}
                                                        </p>
                                                    )}
                                                    {charge.isVoided && charge.voidReason && (
                                                        <p className="text-[10px] text-red-400 italic mt-0.5">Reason: {charge.voidReason}</p>
                                                    )}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-6">
                                                <div className="text-right">
                                                    <p className={`font-black ${charge.isVoided ? 'text-slate-400 line-through' : 'text-slate-900'}`}>{(Number(charge.amount) * charge.quantity).toLocaleString()} EGP</p>
                                                    <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{charge.category || 'OTHER'}</p>
                                                </div>
                                                {!admission.isLocked && !charge.isVoided && (
                                                    <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                                        {/* Only allow editing of regular charges, not professional ones with performers */}
                                                        {!charge.performerDoctorId && (
                                                            <Button 
                                                                variant="ghost" 
                                                                size="icon" 
                                                                className="h-8 w-8 text-slate-400 hover:text-blue-600"
                                                                onClick={() => {
                                                                    setEditingCharge(charge);
                                                                    setEditQuantity(charge.quantity);
                                                                }}
                                                            >
                                                                <Edit2 className="h-3.5 w-3.5" />
                                                            </Button>
                                                        )}
                                                        <Button 
                                                            variant="ghost" 
                                                            size="icon" 
                                                            className="h-8 w-8 text-slate-400 hover:text-red-600"
                                                            onClick={() => {
                                                                setVoidingCharge(charge);
                                                            }}
                                                        >
                                                            <X className="h-3.5 w-3.5" />
                                                        </Button>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    ))
                                )}
                            </div>
                        </CardContent>
                    </Card>
                    )}

                    {/* Payments History */}
                    <Card className="border-slate-200 shadow-sm overflow-hidden">
                        <CardHeader className="bg-slate-50/50 border-b py-4">
                            <div className="flex items-center justify-between">
                                <CardTitle className="text-sm font-bold flex items-center gap-2">
                                    <History className="h-4 w-4 text-green-600" />
                                    Payment History
                                </CardTitle>
                                {!admission.isLocked && !isReceptionist && (
                                    <Button 
                                        size="sm" 
                                        variant="ghost" 
                                        className="text-green-600 hover:text-green-700 h-8 gap-1 font-bold text-xs uppercase"
                                        onClick={() => setShowPaymentModal(true)}
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        Add Payment
                                    </Button>
                                )}
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <table className="w-full text-sm">
                                <tbody className="divide-y divide-slate-100">
                                    {admission.payments.map((p: any) => (
                                        <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                                            <td className="p-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="bg-green-50 p-2 rounded-lg">
                                                        <CreditCard className="h-4 w-4 text-green-600" />
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-slate-800">{format(new Date(p.createdAt), 'yyyy-MM-dd HH:mm')}</p>
                                                        <p className="text-[10px] text-slate-400 uppercase font-black tracking-widest">{p.paymentMethod}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4 text-right">
                                                <p className="font-black text-green-600">+{Number(p.amount).toLocaleString()} EGP</p>
                                                <p className="text-[10px] text-slate-400 italic">By {p.collectedBy.username}</p>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar: Case Details & Quick Info */}
                <div className="space-y-6">
                    <Card className="border-slate-200 shadow-sm">
                        <CardHeader className="border-b pb-4">
                            <CardTitle className="text-sm font-bold uppercase tracking-wider text-slate-400">Case Overview</CardTitle>
                        </CardHeader>
                        <CardContent className="p-6 space-y-4">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                                    <User className="h-5 w-5 text-slate-500" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Patient MRN</p>
                                    <p className="font-bold text-slate-900">{admission.patient.mRN}</p>
                                </div>
                            </div>
                            
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                                    <Bed className="h-5 w-5 text-slate-500" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Accommodation</p>
                                    <p className="font-bold text-slate-900">
                                        {admission.bed ? `${admission.bed.ward} - ${admission.bed.roomNumber}` : 'Ambulation'}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                                    <Calendar className="h-5 w-5 text-slate-500" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Stay Duration</p>
                                    <p className="font-bold text-slate-900">{admission.stayDays} Days</p>
                                </div>
                            </div>

                            {admission.doctor && (
                                <div className="flex items-center gap-3">
                                    <div className="h-10 w-10 rounded-full bg-slate-100 flex items-center justify-center">
                                        <Stethoscope className="h-5 w-5 text-slate-500" />
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-[10px] uppercase font-black tracking-widest text-slate-400">Consultant</p>
                                        <p className="font-bold text-slate-900 font-mono uppercase tracking-tighter leading-none">{admission.doctor.name}</p>
                                    </div>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    {/* Quick Add Sidebar simulation or info */}
                    <Card className="border-dashed border-slate-300 bg-slate-50/50">
                        <CardContent className="p-6 text-center">
                            <p className="text-xs text-slate-400 mb-4 italic">Quickly search and add items by clicking below or using keyboard shortcuts.</p>
                            <div className="grid grid-cols-2 gap-2">
                                <Button 
                                    variant="outline" 
                                    className="text-[10px] uppercase font-black py-6 h-auto text-blue-600 border-blue-100 hover:bg-blue-50"
                                    onClick={() => setShowServiceChargeModal(true)}
                                >
                                    Professional Service
                                </Button>
                                <Button 
                                    variant="outline" 
                                    className="text-[10px] uppercase font-black py-6 h-auto"
                                    onClick={() => setShowChargePanel(true)}
                                >
                                    Regular Charge
                                </Button>
                                {!isReceptionist && (
                                    <Button 
                                        variant="outline" 
                                        className="text-[10px] uppercase font-black py-6 h-auto col-span-2"
                                        onClick={() => setShowPaymentModal(true)}
                                    >
                                        Add Payment
                                    </Button>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>

            {/* Hidden Printable Area */}
            <div className="hidden print:block">
                <div ref={printRef}>
                    <HmsPatientStatementPrint admission={admission} groupedCharges={admission.groupedExtraCharges} showInUI={false} />
                </div>
            </div>

            {/* Quick Charge Panel */}
            {showChargePanel && (
                <HmsQuickChargePanel 
                    admissionId={Number(id)} 
                    onClose={() => setShowChargePanel(false)} 
                />
            )}

            {/* Edit Charge Modal */}
            {editingCharge && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="text-lg font-black text-slate-800">Edit Charge</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">{editingCharge.description}</p>
                            </div>
                            <button onClick={() => setEditingCharge(null)} className="p-2 text-slate-300 hover:text-slate-600"><X className="h-5 w-5" /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Quantity</label>
                                <input 
                                    type="number" 
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-bold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all"
                                    value={editQuantity}
                                    onChange={(e) => setEditQuantity(parseInt(e.target.value) || 0)}
                                />
                            </div>
                            <div className="bg-blue-50 p-4 rounded-xl border border-blue-100">
                                <p className="text-[10px] text-blue-700 font-bold uppercase mb-1">Total Estimated</p>
                                <p className="text-xl font-black text-blue-900">
                                    {(editQuantity * Number(editingCharge.amount)).toLocaleString()} EGP
                                </p>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <Button variant="outline" className="flex-1 font-bold py-6" onClick={() => setEditingCharge(null)}>Cancel</Button>
                            <Button 
                                className="flex-1 bg-blue-600 hover:bg-blue-700 font-bold py-6"
                                onClick={() => {
                                    updateCharge.mutate({ 
                                        id: editingCharge.id, 
                                        data: { quantity: editQuantity } 
                                    });
                                }}
                                disabled={updateCharge.isPending}
                            >
                                {updateCharge.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save Changes"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Void Charge Modal */}
            {voidingCharge && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-red-50/50">
                            <div>
                                <h3 className="text-lg font-black text-red-800 uppercase tracking-tighter">Void Charge</h3>
                                <p className="text-xs text-red-400 font-bold uppercase tracking-widest">{voidingCharge.description}</p>
                            </div>
                            <button onClick={() => setVoidingCharge(null)} className="p-2 text-red-300 hover:text-red-600"><X className="h-5 w-5" /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-[10px] font-black uppercase tracking-widest text-slate-400 mb-1.5">Reason for Voiding</label>
                                <textarea 
                                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-100 rounded-xl font-medium text-slate-700 focus:outline-none focus:border-red-500 focus:ring-4 focus:ring-red-500/10 transition-all min-h-[100px]"
                                    placeholder="e.g. Error in selection, test entry, patient refused..."
                                    value={voidReason}
                                    onChange={(e) => setVoidReason(e.target.value)}
                                />
                            </div>
                            <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-3">
                                <AlertCircle className="h-5 w-5 text-red-600 mt-0.5" />
                                <p className="text-xs text-red-700 font-medium">
                                    Voiding will reverse the charge amount from the patient's balance. This action will be logged and cannot be undone.
                                </p>
                            </div>
                        </div>
                        <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                            <Button variant="outline" className="flex-1 font-bold py-6" onClick={() => setVoidingCharge(null)}>Cancel</Button>
                            <Button 
                                className="flex-1 bg-red-600 hover:bg-red-700 font-bold py-6 shadow-lg shadow-red-100"
                                onClick={() => {
                                    voidCharge.mutate({ 
                                        chargeId: voidingCharge.id, 
                                        reason: voidReason 
                                    });
                                }}
                                disabled={voidCharge.isPending || !voidReason.trim()}
                            >
                                {voidCharge.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : "Confirm Void"}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Service Charge Modal */}
            <HmsServiceChargeModal 
                admissionId={Number(id)}
                open={showServiceChargeModal}
                onClose={() => setShowServiceChargeModal(false)}
            />

            {/* Multiple Payment Modal */}
            {showPaymentModal && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="text-lg font-black text-slate-800">Add Payments</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                                    {admission.admissionNumber} — {admission.patient.firstName} {admission.patient.lastName}
                                </p>
                            </div>
                            <button onClick={() => setShowPaymentModal(false)} className="p-2 text-slate-300 hover:text-slate-600">
                                <Plus className="h-5 w-5 rotate-45" />
                            </button>
                        </div>
                        <div className="max-h-[80vh] overflow-y-auto">
                            <MultiplePaymentForm 
                                admissionId={admission.id}
                                admissionNumber={admission.admissionNumber}
                                totalAmount={Number(admission.totalAmount)}
                                totalPaid={Number(admission.totalPaid)}
                                onSuccess={() => {
                                    setShowPaymentModal(false);
                                    toast.success("Payments added successfully");
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
