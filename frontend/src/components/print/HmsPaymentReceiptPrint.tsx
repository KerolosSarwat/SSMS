import { useTranslation } from 'react-i18next';
import PrintableLayout from '../PrintableLayout';
import { format } from 'date-fns';

interface Props {
    admissionData: {
        admissionNumber: string;
        patient: { firstName: string; lastName: string; mRN: string };
    } | null;
    payments: Array<{
        amount: number;
        paymentMethod: string;
        createdAt: string;
    }>;
    totalAmount: number;
    showInUI?: boolean;
}

export default function HmsPaymentReceiptPrint({ admissionData, payments, totalAmount, showInUI }: Props) {
    const { t } = useTranslation();
    
    if (!admissionData) return null;

    return (
        <PrintableLayout title={t('hms.reports.printable.paymentReceipt.title', { defaultValue: 'Official Payment Receipt' })} showInUI={showInUI}>
            
            {/* Patient & Admission Info */}
            <div className="border border-slate-300 rounded-lg p-6 mb-8 bg-slate-50 grid grid-cols-2 gap-8 text-sm">
                <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-1">Patient Information</p>
                    <p className="font-bold text-lg text-slate-800">{admissionData.patient.firstName} {admissionData.patient.lastName}</p>
                    <p className="text-slate-600 mt-1">MRN: <span className="font-semibold">{admissionData.patient.mRN}</span></p>
                </div>
                <div className="text-right">
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-1">Admission Details</p>
                    <p className="font-bold text-lg text-slate-800">#{admissionData.admissionNumber}</p>
                    <p className="text-slate-500 text-xs mt-1">Date: {format(new Date(), 'yyyy-MM-dd')}</p>
                </div>
            </div>

            {/* Payments List */}
            <div className="space-y-6">
                <h3 className="font-bold text-blue-900 border-b-2 border-blue-100 pb-2 text-base uppercase tracking-widest">Payment Breakdown</h3>
                
                <table className="w-full text-sm border-collapse">
                    <thead>
                        <tr className="bg-slate-100 text-slate-600 uppercase text-[10px] font-black tracking-widest">
                            <th className="p-3 text-left">Date & Time</th>
                            <th className="p-3 text-left">Method</th>
                            <th className="p-3 text-right">Amount</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {payments.map((p, idx) => (
                            <tr key={idx} className="text-slate-700">
                                <td className="p-3 font-mono">{format(new Date(p.createdAt), 'yyyy-MM-dd HH:mm')}</td>
                                <td className="p-3 font-bold uppercase tracking-tighter text-xs">{p.paymentMethod}</td>
                                <td className="p-3 text-right font-black">EGP {Number(p.amount).toLocaleString()}</td>
                            </tr>
                        ))}
                    </tbody>
                    <tfoot>
                        <tr className="bg-slate-900 text-white font-black">
                            <td colSpan={2} className="p-4 text-right uppercase tracking-widest text-xs">Total Amount Paid</td>
                            <td className="p-4 text-right text-xl font-black">EGP {totalAmount.toLocaleString()}</td>
                        </tr>
                    </tfoot>
                </table>

                <div className="mt-12 p-6 border-2 border-dashed border-slate-200 rounded-2xl text-slate-500 text-[10px] leading-relaxed italic text-center">
                    <p>
                        This is a computer-generated receipt for payments received. 
                        Please keep this for your records. All amounts are in Egyptian Pounds (EGP).
                        Thank you for choosing Care Plus Hospital.
                    </p>
                </div>
            </div>

        </PrintableLayout>
    );
}
