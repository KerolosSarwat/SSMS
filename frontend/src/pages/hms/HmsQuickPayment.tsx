import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Loader2, 
    Search, 
    CreditCard, 
    X,
    AlertCircle
} from 'lucide-react';
import MultiplePaymentForm from '../../components/hms/MultiplePaymentForm';
import { toast } from 'sonner';

export default function HmsQuickPayment() {
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAdmission, setSelectedAdmission] = useState<any>(null);

    const { data: admissions = [], isLoading } = useQuery({
        queryKey: ['hms-active-admissions-search', searchTerm],
        queryFn: () => hmsService.getAdmissions({
            status: 'ACTIVE',
            patientName: searchTerm || undefined
        }),
        enabled: searchTerm.length >= 3
    });

    return (
        <div className="space-y-6 max-w-4xl mx-auto">
            <div className="flex items-center gap-3">
                <div className="bg-green-600 p-2 rounded-xl shadow-lg shadow-green-100">
                    <CreditCard className="h-6 w-6 text-white" />
                </div>
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Quick Patient Payment</h1>
                    <p className="text-sm text-slate-500">Search and add payments for active admissions</p>
                </div>
            </div>

            <Card className="border-slate-200 shadow-sm overflow-hidden">
                <CardHeader className="bg-slate-50/50 border-b py-6 px-6">
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by Patient Name, Phone or MRN (min 3 chars)..."
                            className="w-full pl-12 pr-4 py-3 text-lg border-2 border-slate-200 rounded-xl focus:ring-4 focus:ring-blue-500/10 focus:border-blue-500 outline-none bg-white transition-all font-medium"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            autoFocus
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="p-20 text-center">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mx-auto mb-4" />
                            <p className="text-slate-500 font-medium">Searching admissions...</p>
                        </div>
                    ) : searchTerm.length < 3 ? (
                        <div className="p-20 text-center text-slate-400">
                            <Search className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p className="text-lg">Enter at least 3 characters to search</p>
                        </div>
                    ) : admissions.length === 0 ? (
                        <div className="p-20 text-center text-slate-400">
                            <AlertCircle className="h-12 w-12 mx-auto mb-4 opacity-20" />
                            <p className="text-lg">No active admissions found matching "{searchTerm}"</p>
                        </div>
                    ) : (
                        <div className="divide-y divide-slate-100">
                            {admissions.map((adm: any) => (
                                <div key={adm.id} className="p-6 hover:bg-slate-50 transition-colors flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className="h-12 w-12 rounded-full bg-blue-50 flex items-center justify-center text-blue-600 font-bold text-lg">
                                            {adm.patient.firstName.substring(0, 1)}
                                        </div>
                                        <div>
                                            <div className="font-bold text-slate-900 text-lg">
                                                {adm.patient.firstName} {adm.patient.lastName}
                                            </div>
                                            <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                                                <span className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-blue-600 font-bold uppercase tracking-tighter">
                                                    {adm.admissionNumber}
                                                </span>
                                                <span className="text-slate-300">•</span>
                                                <span>MRN: {adm.patient.mRN}</span>
                                                {adm.bed && (
                                                    <>
                                                        <span className="text-slate-300">•</span>
                                                        <span>{adm.bed.ward} - {adm.bed.roomNumber}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <Button 
                                        onClick={() => setSelectedAdmission(adm)}
                                        className="bg-blue-600 hover:bg-blue-700 font-bold px-6 shadow-lg shadow-blue-100"
                                    >
                                        Add Payment
                                    </Button>
                                </div>
                            ))}
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Payment Modal */}
            {selectedAdmission && (
                <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
                            <div>
                                <h3 className="text-lg font-black text-slate-800">Add Payments</h3>
                                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest">
                                    {selectedAdmission.admissionNumber} — {selectedAdmission.patient.firstName} {selectedAdmission.patient.lastName}
                                </p>
                            </div>
                            <button onClick={() => setSelectedAdmission(null)} className="p-2 text-slate-300 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>
                        <div className="max-h-[80vh] overflow-y-auto">
                            <MultiplePaymentForm 
                                admissionId={selectedAdmission.id}
                                admissionNumber={selectedAdmission.admissionNumber}
                                totalAmount={Number(selectedAdmission.totalAmount)}
                                totalPaid={Number(selectedAdmission.totalPaid)}
                                onSuccess={() => {
                                    setSelectedAdmission(null);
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
