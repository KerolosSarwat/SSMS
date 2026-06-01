import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Search, CreditCard, User, Phone, DollarSign, Receipt, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import ErrorHandler from '@/lib/errorHandler';

interface SimplePayment {
    patientName: string;
    patientPhone: string;
    invoiceNumber: string;
    totalAmount: number;
    paidAmount: number;
    remainingAmount: number;
    paymentAmount: string;
}

export default function SimpleInstallments() {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [searching, setSearching] = useState(false);
    const [invoices, setInvoices] = useState<SimplePayment[]>([]);
    const [selectedInvoice, setSelectedInvoice] = useState<SimplePayment | null>(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [success, setSuccess] = useState(false);

    const searchInvoices = async () => {
        if (!searchTerm.trim()) {
            ErrorHandler.showWarning('Please enter patient name or invoice number');
            return;
        }

        try {
            setSearching(true);
            
            // Use the /invoices/partial endpoint which searches partially-paid invoices
            const response = await api.get('/invoices/partial', {
                params: { search: searchTerm }
            });
            
            const invoices = response.data || [];
            const transformed = invoices.map((inv: any) => ({
                patientName: inv.patient ? `${inv.patient.firstName} ${inv.patient.lastName}` : 'Unknown',
                patientPhone: inv.patient?.phone || '',
                invoiceNumber: inv.appointment?.reservationNumber || inv.id,
                totalAmount: Number(inv.amount) || 0,
                paidAmount: Number(inv.paidAmount) || 0,
                remainingAmount: (Number(inv.amount) || 0) - (Number(inv.paidAmount) || 0),
                paymentAmount: '',
                id: inv.id
            }));
            
            setInvoices(transformed);
            
            if (transformed.length === 0) {
                ErrorHandler.showInfo('No invoices found for this search');
            }
        } catch (error) {
            ErrorHandler.handleNetworkError(error);
        } finally {
            setSearching(false);
        }
    };

    const selectInvoice = (invoice: SimplePayment) => {
        setSelectedInvoice(invoice);
        setPaymentAmount(invoice.remainingAmount.toString());
    };

    const collectPayment = async () => {
        if (!selectedInvoice || !paymentAmount) {
            ErrorHandler.showWarning('Please select an invoice and enter payment amount');
            return;
        }

        const amount = parseFloat(paymentAmount);
        if (amount <= 0) {
            ErrorHandler.showWarning('Payment amount must be greater than 0');
            return;
        }

        if (amount > selectedInvoice.remainingAmount) {
            ErrorHandler.showWarning('Payment amount cannot exceed remaining balance');
            return;
        }

        try {
            setLoading(true);
            
            // Use the correct invoice collect endpoint: POST /invoices/:id/collect
            await api.post(`/invoices/${selectedInvoice.id}/collect`, {
                amount: amount
            });
            
            setSuccess(true);
            setSelectedInvoice(null);
            setPaymentAmount('');
            
            // Refresh search results
            await searchInvoices();
            
            ErrorHandler.showSuccess(`Payment of ${amount.toFixed(2)} جنيه collected successfully`);
            
        } catch (error) {
            ErrorHandler.handleNetworkError(error);
        } finally {
            setLoading(false);
            setTimeout(() => setSuccess(false), 3000);
        }
    };

    return (
        <div className="max-w-4xl mx-auto p-4 space-y-6">
            {/* Header */}
            <div className="text-center mb-8">
                <h1 className="text-2xl font-bold text-slate-800 mb-2">
                    {t('simplePayments.title', 'Collect Payments')}
                </h1>
                <p className="text-slate-600">
                    {t('simplePayments.subtitle', 'Quickly search and collect patient payments')}
                </p>
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-green-800 font-medium">✅ Payment collected successfully!</div>
                </div>
            )}

            {/* Search Section */}
            <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                <h3 className="text-lg font-semibold text-slate-800 mb-4">
                    {t('simplePayments.searchTitle', 'Find Patient Invoice')}
                </h3>
                
                <div className="flex gap-3">
                    <div className="flex-1">
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && searchInvoices()}
                            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder={t('simplePayments.searchPlaceholder', 'Enter patient name or invoice number...')}
                        />
                    </div>
                    <Button
                        onClick={searchInvoices}
                        disabled={searching}
                        className="px-6 py-3 min-h-[48px]"
                    >
                        <Search className="h-4 w-4 mr-2" />
                        {searching ? t('common.searching', 'Searching...') : t('common.search', 'Search')}
                    </Button>
                </div>
            </div>

            {/* Search Results */}
            {invoices.length > 0 && (
                <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">
                        {t('simplePayments.results', 'Search Results')}
                    </h3>
                    
                    <div className="space-y-3">
                        {invoices.map((invoice, index) => (
                            <div
                                key={index}
                                className={`border rounded-lg p-4 cursor-pointer transition-all ${
                                    selectedInvoice?.invoiceNumber === invoice.invoiceNumber
                                        ? 'border-blue-500 bg-blue-50'
                                        : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                                }`}
                                onClick={() => selectInvoice(invoice)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex-1">
                                        <div className="flex items-center gap-2 mb-2">
                                            <User className="h-4 w-4 text-slate-500" />
                                            <span className="font-medium text-slate-800">
                                                {invoice.patientName}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-slate-600">
                                            <Phone className="h-4 w-4" />
                                            {invoice.patientPhone}
                                        </div>
                                        <div className="text-sm text-slate-600 mt-1">
                                            Invoice: {invoice.invoiceNumber}
                                        </div>
                                    </div>
                                    
                                    <div className="text-right">
                                        <div className="text-sm text-slate-600">
                                            {t('simplePayments.total', 'Total')}: {invoice.totalAmount.toFixed(2)} جنيه
                                        </div>
                                        <div className="text-sm text-slate-600">
                                            {t('simplePayments.paid', 'Paid')}: {invoice.paidAmount.toFixed(2)} جنيه
                                        </div>
                                        <div className={`font-semibold ${
                                            invoice.remainingAmount > 0 ? 'text-orange-600' : 'text-green-600'
                                        }`}>
                                            {t('simplePayments.remaining', 'Remaining')}: {invoice.remainingAmount.toFixed(2)} جنيه
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Payment Collection */}
            {selectedInvoice && (
                <div className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                    <h3 className="text-lg font-semibold text-slate-800 mb-4">
                        {t('simplePayments.collectPayment', 'Collect Payment')}
                    </h3>
                    
                    <div className="space-y-4">
                        {/* Selected Invoice Summary */}
                        <div className="bg-blue-50 rounded-lg p-4">
                            <h4 className="font-medium text-blue-800 mb-2">
                                {t('simplePayments.selectedInvoice', 'Selected Invoice')}
                            </h4>
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <span className="text-blue-600">{t('simplePayments.patient', 'Patient')}:</span>
                                    <span className="ml-2 font-medium">{selectedInvoice.patientName}</span>
                                </div>
                                <div>
                                    <span className="text-blue-600">{t('simplePayments.invoice', 'Invoice')}:</span>
                                    <span className="ml-2 font-medium">{selectedInvoice.invoiceNumber}</span>
                                </div>
                                <div>
                                    <span className="text-blue-600">{t('simplePayments.total', 'Total')}:</span>
                                    <span className="ml-2 font-medium">{selectedInvoice.totalAmount.toFixed(2)} جنيه</span>
                                </div>
                                <div>
                                    <span className="text-blue-600">{t('simplePayments.remaining', 'Remaining')}:</span>
                                    <span className="ml-2 font-bold text-orange-600">{selectedInvoice.remainingAmount.toFixed(2)} جنيه</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Amount */}
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                <DollarSign className="inline h-4 w-4 mr-1" />
                                {t('simplePayments.paymentAmount', 'Payment Amount')}
                            </label>
                            <input
                                type="number"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg font-medium"
                                placeholder="0.00"
                                step="0.01"
                                min="0"
                                max={selectedInvoice.remainingAmount}
                            />
                            <div className="mt-2 text-sm text-slate-600">
                                {t('simplePayments.maxPayment', 'Maximum payment')}: {selectedInvoice.remainingAmount.toFixed(2)} جنيه
                            </div>
                        </div>

                        {/* Action Buttons */}
                        <div className="flex gap-3">
                            <Button
                                variant="outline"
                                onClick={() => setSelectedInvoice(null)}
                                className="flex-1"
                            >
                                {t('common.cancel', 'Cancel')}
                            </Button>
                            <Button
                                onClick={collectPayment}
                                disabled={loading || !paymentAmount}
                                className="flex-1 bg-green-600 hover:bg-green-700"
                            >
                                <CreditCard className="h-4 w-4 mr-2" />
                                {loading ? t('common.processing', 'Processing...') : t('simplePayments.collectPayment', 'Collect Payment')}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
                <h4 className="font-semibold mb-2">{t('simplePayments.howToUse', 'How to use:')}</h4>
                <ul className="list-disc list-inside space-y-1">
                    <li>{t('simplePayments.step1', 'Enter patient name or invoice number in the search box')}</li>
                    <li>{t('simplePayments.step2', 'Click "Search" to find matching invoices')}</li>
                    <li>{t('simplePayments.step3', 'Click on an invoice to select it for payment')}</li>
                    <li>{t('simplePayments.step4', 'Enter the payment amount (maximum is the remaining balance)')}</li>
                    <li>{t('simplePayments.step5', 'Click "Collect Payment" to process the payment')}</li>
                </ul>
            </div>
        </div>
    );
}
