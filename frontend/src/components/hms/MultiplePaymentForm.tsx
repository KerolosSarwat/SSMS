import React, { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { hmsService } from '../../services/hmsService';
import { Plus, Trash2, CreditCard, DollarSign, AlertCircle, CheckCircle, Printer, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { z } from 'zod';
import HmsPaymentReceiptPrint from '../print/HmsPaymentReceiptPrint';

interface Payment {
    amount: number;
    paymentMethod: 'CASH' | 'CARD' | 'INSURANCE';
    note?: string;
}

interface MultiplePaymentFormProps {
    admissionId: number;
    admissionNumber: string;
    totalAmount: number;
    totalPaid: number;
    onSuccess?: (result: any) => void;
}

const paymentSchema = z.object({
    amount: z.number().min(0.01, 'Amount must be greater than 0'),
    paymentMethod: z.enum(['CASH', 'CARD', 'INSURANCE']),
    note: z.string().optional()
});

const MultiplePaymentForm: React.FC<MultiplePaymentFormProps> = ({
    admissionId,
    admissionNumber,
    totalAmount,
    totalPaid,
    onSuccess
}) => {
    const queryClient = useQueryClient();
    const [payments, setPayments] = useState<Payment[]>([
        { amount: 0, paymentMethod: 'CASH' }
    ]);
    const [errors, setErrors] = useState<Record<number, Record<string, string>>>({});
    const [lastResult, setLastResult] = useState<any>(null);
    const [showReceipt, setShowReceipt] = useState(false);

    const currentBalance = totalAmount - totalPaid;
    const totalPaymentAmount = payments.reduce((sum, p) => sum + p.amount, 0);
    const remainingBalance = currentBalance - totalPaymentAmount;

    // Add payment mutation
    const addPaymentsMutation = useMutation({
        mutationFn: (paymentsData: Payment[]) => hmsService.addMultiplePayments(admissionId, paymentsData),
        onSuccess: (data) => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', String(admissionId)] });
            queryClient.invalidateQueries({ queryKey: ['active-admissions'] });
            queryClient.invalidateQueries({ queryKey: ['hms-admissions'] });
            
            setLastResult(data);
            onSuccess?.(data);
        },
        onError: (error: Error) => {
            console.error('Error adding payments:', error);
        }
    });

    const addPayment = () => {
        setPayments(prev => [...prev, { amount: 0, paymentMethod: 'CASH' }]);
    };

    const removePayment = (index: number) => {
        setPayments(prev => prev.filter((_, i) => i !== index));
        setErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[index];
            return newErrors;
        });
    };

    const updatePayment = (index: number, field: keyof Payment, value: any) => {
        setPayments(prev => prev.map((payment, i) => 
            i === index ? { ...payment, [field]: value } : payment
        ));
        
        // Clear error for this field when user starts typing
        if (errors[index]) {
            setErrors(prev => ({
                ...prev,
                [index]: { ...prev[index], [field]: '' }
            }));
        }
    };

    const validateAllPayments = (): boolean => {
        let allValid = true;
        const newErrors: Record<number, Record<string, string>> = {};

        payments.forEach((payment, index) => {
            try {
                paymentSchema.parse(payment);
            } catch (error) {
                if (error instanceof z.ZodError) {
                    newErrors[index] = {};
                    error.issues.forEach(issue => {
                        newErrors[index][String(issue.path[0])] = issue.message;
                    });
                    allValid = false;
                }
            }
        });

        setErrors(newErrors);
        return allValid;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        
        if (payments.length === 0) {
            alert('Please add at least one payment');
            return;
        }

        if (totalPaymentAmount <= 0) {
            alert('Total payment amount must be greater than 0');
            return;
        }

        if (!validateAllPayments()) {
            return;
        }

        // Filter out payments with 0 amount
        const validPayments = payments.filter(p => p.amount > 0);
        
        if (validPayments.length === 0) {
            alert('Please enter payment amounts');
            return;
        }

        addPaymentsMutation.mutate(validPayments);
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-EG', {
            style: 'currency',
            currency: 'EGP'
        }).format(amount);
    };

    const getPaymentMethodIcon = (method: string) => {
        const icons = {
            'CASH': <DollarSign className="h-4 w-4" />,
            'CARD': <CreditCard className="h-4 w-4" />,
            'INSURANCE': <AlertCircle className="h-4 w-4" />
        };
        return icons[method as keyof typeof icons] || <DollarSign className="h-4 w-4" />;
    };

    return (
        <div className="bg-white rounded-lg shadow-md p-6">
            {/* Header */}
            <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Multiple Payments</h3>
                <div className="text-sm text-gray-600">
                    <span className="font-medium">Admission:</span> {admissionNumber} | 
                    <span className="font-medium ml-2">Current Balance:</span> 
                    <span className={`font-bold ml-1 ${currentBalance > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {formatCurrency(currentBalance)}
                    </span>
                </div>
            </div>

            {/* Payment Summary */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                        <span className="text-blue-700">Current Balance:</span>
                        <span className="ml-2 font-medium text-blue-900">
                            {formatCurrency(currentBalance)}
                        </span>
                    </div>
                    <div>
                        <span className="text-blue-700">Total Payment:</span>
                        <span className="ml-2 font-medium text-blue-900">
                            {formatCurrency(totalPaymentAmount)}
                        </span>
                    </div>
                    <div>
                        <span className="text-blue-700">Remaining Balance:</span>
                        <span className={`ml-2 font-medium ${remainingBalance >= 0 ? 'text-blue-900' : 'text-green-600'}`}>
                            {formatCurrency(remainingBalance)}
                        </span>
                    </div>
                </div>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
                {/* Payments List */}
                <div className="space-y-4">
                    {payments.map((payment, index) => (
                        <div key={index} className="border border-gray-200 rounded-lg p-4 bg-gray-50">
                            <div className="flex items-center justify-between mb-3">
                                <h4 className="text-sm font-medium text-gray-900">
                                    Payment {index + 1}
                                </h4>
                                {payments.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => removePayment(index)}
                                        className="text-red-600 hover:text-red-800"
                                    >
                                        <Trash2 className="h-4 w-4" />
                                    </button>
                                )}
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Amount *
                                    </label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        value={payment.amount || ''}
                                        onChange={(e) => updatePayment(index, 'amount', parseFloat(e.target.value) || 0)}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                            errors[index]?.amount ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                        placeholder="0.00"
                                    />
                                    {errors[index]?.amount && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-3 w-3 mr-1" />
                                            {errors[index].amount}
                                        </p>
                                    )}
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Payment Method *
                                    </label>
                                    <div className="relative">
                                        <select
                                            value={payment.paymentMethod}
                                            onChange={(e) => updatePayment(index, 'paymentMethod', e.target.value)}
                                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 appearance-none ${
                                                errors[index]?.paymentMethod ? 'border-red-500' : 'border-gray-300'
                                            }`}
                                        >
                                            <option value="CASH">Cash</option>
                                            <option value="CARD">Card</option>
                                            <option value="INSURANCE">Insurance</option>
                                        </select>
                                        <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                            {getPaymentMethodIcon(payment.paymentMethod)}
                                        </div>
                                    </div>
                                    {errors[index]?.paymentMethod && (
                                        <p className="mt-1 text-sm text-red-600 flex items-center">
                                            <AlertCircle className="h-3 w-3 mr-1" />
                                            {errors[index].paymentMethod}
                                        </p>
                                    )}
                                </div>
                                
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Note (optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={payment.note || ''}
                                        onChange={(e) => updatePayment(index, 'note', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Payment note..."
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Add Payment Button */}
                <div className="flex justify-center">
                    <button
                        type="button"
                        onClick={addPayment}
                        className="flex items-center px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        Add Payment
                    </button>
                </div>

                {/* Action Buttons */}
                <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
                    <button
                        type="button"
                        onClick={() => {
                            setPayments([{ amount: 0, paymentMethod: 'CASH' }]);
                            setErrors({});
                        }}
                        className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
                    >
                        Clear
                    </button>
                    <button
                        type="submit"
                        className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                        disabled={addPaymentsMutation.isPending || totalPaymentAmount <= 0}
                    >
                        {addPaymentsMutation.isPending ? (
                            <>
                                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                Processing...
                            </>
                        ) : (
                            <>
                                <CreditCard className="h-4 w-4 mr-2" />
                                Add {payments.length} Payment{payments.length > 1 ? 's' : ''}
                            </>
                        )}
                    </button>
                </div>
            </form>

            {/* Success Message */}
            {addPaymentsMutation.isSuccess && (
                <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
                    <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                    <div className="flex-1">
                        <span className="text-sm text-green-800">
                            Successfully added {lastResult?.count || payments.length} payments totaling {formatCurrency(totalPaymentAmount)}!
                        </span>
                        <div className="mt-3 flex gap-2">
                            <Button 
                                size="sm" 
                                variant="outline" 
                                className="bg-white border-green-200 text-green-700 hover:bg-green-50 gap-2"
                                onClick={() => setShowReceipt(true)}
                            >
                                <Printer className="h-4 w-4" />
                                Print Receipt
                            </Button>
                            <Button 
                                size="sm" 
                                variant="ghost" 
                                className="text-slate-500 text-xs"
                                onClick={() => {
                                    setPayments([{ amount: 0, paymentMethod: 'CASH' }]);
                                    setErrors({});
                                    setLastResult(null);
                                }}
                            >
                                Add Another
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Receipt Print Overlay */}
            {showReceipt && lastResult && (
                <div className="fixed inset-0 z-[100] bg-white overflow-auto p-4 md:p-8">
                    <div className="max-w-4xl mx-auto shadow-2xl border p-12 relative bg-white rounded-xl">
                        <Button 
                            variant="ghost" 
                            size="icon" 
                            className="absolute top-4 right-4 print:hidden" 
                            onClick={() => setShowReceipt(false)}
                        >
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <HmsPaymentReceiptPrint 
                            admissionData={{
                                admissionNumber,
                                patient: lastResult.admission?.patient || { firstName: 'Patient', lastName: '', mRN: '' }
                            }}
                            payments={lastResult.payments || []}
                            totalAmount={lastResult.payments?.reduce((sum: number, p: any) => sum + Number(p.amount), 0) || totalPaymentAmount}
                            showInUI={true}
                        />
                        <div className="mt-8 text-center print:hidden">
                            <Button onClick={() => window.print()} className="gap-2 bg-blue-600 hover:bg-blue-700 px-8 py-6 text-lg font-bold shadow-lg shadow-blue-100">
                                <Printer className="h-5 w-5" /> Confirm Print
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Error Message */}
            {addPaymentsMutation.error && (
                <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
                    <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                    <span className="text-sm text-red-800">
                        {addPaymentsMutation.error.message}
                    </span>
                </div>
            )}
        </div>
    );
};

export default MultiplePaymentForm;
