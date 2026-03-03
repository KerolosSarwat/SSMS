import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Search, CreditCard, Printer, CheckCircle, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import PaymentReceipt from '@/components/PaymentReceipt';

interface PartialInvoice {
    id: number;
    amount: number;
    paidAmount: number;
    status: string;
    patient: {
        id: number;
        firstName: string;
        lastName: string;
        mRN: string;
        phone?: string;
        externalParty?: { name: string; discountRate: number } | null;
    };
    appointment: {
        id: number;
        reservationNumber: string;
        startTime: string;
        status: string;
        queueNumber?: number | null;
        doctor: { id: number; name: string };
        clinic: { id: number; name: string };
        services: Array<{ service: { id: number; name: string; price: number } }>;
    };
}

interface CollectPaymentResult extends PartialInvoice {
    previousPaidAmount: number;
    thisPayment: number;
    newRemainingBalance: number;
    collectedBy: string;
    collectedAt: string;
}

export default function Installments() {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [invoices, setInvoices] = useState<PartialInvoice[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedInvoice, setSelectedInvoice] = useState<PartialInvoice | null>(null);
    const [paymentAmount, setPaymentAmount] = useState('');
    const [paying, setPaying] = useState(false);
    const [error, setError] = useState('');
    const [paymentResult, setPaymentResult] = useState<CollectPaymentResult | null>(null);
    const [searched, setSearched] = useState(false);

    const searchInvoices = async () => {
        try {
            setLoading(true);
            setError('');
            setSelectedInvoice(null);
            setPaymentResult(null);
            const params = searchTerm ? `?search=${encodeURIComponent(searchTerm)}` : '';
            const response = await api.get(`/invoices/partial${params}`);
            setInvoices(response.data);
            setSearched(true);
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to search');
        } finally {
            setLoading(false);
        }
    };

    const handleCollectPayment = async () => {
        if (!selectedInvoice) return;
        const amount = parseFloat(paymentAmount);
        if (isNaN(amount) || amount <= 0) {
            setError(t('installments.errors.invalidAmount', { defaultValue: 'Please enter a valid payment amount' }));
            return;
        }
        const remaining = Number(selectedInvoice.amount) - Number(selectedInvoice.paidAmount);
        if (amount > remaining + 0.01) {
            setError(t('installments.errors.exceedsRemaining', { defaultValue: 'Payment amount exceeds remaining balance' }));
            return;
        }

        try {
            setPaying(true);
            setError('');
            const response = await api.post(`/invoices/${selectedInvoice.id}/collect`, { amount });
            setPaymentResult(response.data);
            // Remove from list or update
            setInvoices(prev => prev.filter(inv => inv.id !== selectedInvoice.id));
            setSelectedInvoice(null);
            setPaymentAmount('');
        } catch (err: any) {
            setError(err.response?.data?.error || 'Failed to collect payment');
        } finally {
            setPaying(false);
        }
    };

    const handlePrintReceipt = () => {
        window.print();
    };

    const handleSelectInvoice = (invoice: PartialInvoice) => {
        setSelectedInvoice(invoice);
        setPaymentResult(null);
        setPaymentAmount('');
        setError('');
    };

    const remaining = selectedInvoice
        ? Number(selectedInvoice.amount) - Number(selectedInvoice.paidAmount)
        : 0;

    return (
        <div className="space-y-6">
            {/* Print CSS — hides everything except the receipt, same as reprint ticket */}
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-receipt-wrapper, .printable-receipt-wrapper * {
                        visibility: visible;
                    }
                    .printable-receipt-wrapper {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .no-print {
                        display: none !important;
                    }
                }
            `}</style>

            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-900 mb-2">
                    {t('installments.title', { defaultValue: 'Installment Payments' })}
                </h1>
                <p className="text-slate-600">
                    {t('installments.subtitle', { defaultValue: 'Search for partially paid reservations and collect remaining payments' })}
                </p>
            </div>

            {/* Search Bar */}
            <div className="bg-white rounded-xl shadow-sm border p-4">
                <div className="flex gap-3">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && searchInvoices()}
                            placeholder={t('installments.searchPlaceholder', { defaultValue: 'Search by patient name or reservation number...' })}
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>
                    <button
                        onClick={searchInvoices}
                        disabled={loading}
                        className="px-6 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors font-medium flex items-center gap-2"
                    >
                        <Search className="h-4 w-4" />
                        {t('installments.search', { defaultValue: 'Search' })}
                    </button>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center gap-2 text-red-700">
                    <AlertCircle className="h-5 w-5 flex-shrink-0" />
                    <span>{error}</span>
                </div>
            )}

            {/* Payment Success + Receipt */}
            {paymentResult && (
                <div className="bg-green-50 border border-green-200 rounded-xl p-6 space-y-4 no-print">
                    <div className="flex items-center gap-3">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                        <div>
                            <h3 className="text-lg font-bold text-green-800">
                                {t('installments.paymentSuccess', { defaultValue: 'Payment Collected Successfully!' })}
                            </h3>
                            <p className="text-green-700 text-sm">
                                EGP {paymentResult.thisPayment.toFixed(2)} {t('installments.collectedFrom', { defaultValue: 'collected from' })} {paymentResult.patient.firstName} {paymentResult.patient.lastName}
                                {paymentResult.newRemainingBalance <= 0
                                    ? ` — ${t('installments.fullyPaid', { defaultValue: 'Invoice is now fully paid!' })}`
                                    : ` — ${t('installments.remainingAfter', { defaultValue: 'Remaining' })}: EGP ${paymentResult.newRemainingBalance.toFixed(2)}`
                                }
                            </p>
                        </div>
                    </div>

                    <button
                        onClick={handlePrintReceipt}
                        className="px-6 py-2.5 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-medium flex items-center gap-2"
                    >
                        <Printer className="h-4 w-4" />
                        {t('installments.printReceipt', { defaultValue: 'Print Receipt' })}
                    </button>
                </div>
            )}

            {/* Printable receipt — hidden on screen, visible when printing */}
            {paymentResult && (
                <div className="hidden print:block printable-receipt-wrapper">
                    <PaymentReceipt paymentData={paymentResult} />
                </div>
            )}

            {/* Results */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Invoice List */}
                <div className={`${selectedInvoice ? 'lg:col-span-2' : 'lg:col-span-3'} space-y-3`}>
                    {loading ? (
                        <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-slate-500">
                            <div className="animate-spin h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full mx-auto mb-3" />
                            {t('common.loading', { defaultValue: 'Loading...' })}
                        </div>
                    ) : invoices.length === 0 && searched ? (
                        <div className="bg-white rounded-xl shadow-sm border p-12 text-center text-slate-500">
                            <CreditCard className="h-12 w-12 mx-auto mb-3 text-slate-300" />
                            <p className="font-medium">{t('installments.noResults', { defaultValue: 'No partially paid reservations found' })}</p>
                            <p className="text-sm mt-1">{t('installments.noResultsHint', { defaultValue: 'Try searching with a different term or leave empty to see all' })}</p>
                        </div>
                    ) : (
                        invoices.map((invoice) => {
                            const invoiceRemaining = Number(invoice.amount) - Number(invoice.paidAmount);
                            const paidPercent = (Number(invoice.paidAmount) / Number(invoice.amount)) * 100;
                            const isSelected = selectedInvoice?.id === invoice.id;

                            return (
                                <div
                                    key={invoice.id}
                                    onClick={() => handleSelectInvoice(invoice)}
                                    className={`bg-white rounded-xl shadow-sm border p-4 cursor-pointer transition-all hover:shadow-md ${isSelected ? 'ring-2 ring-blue-500 border-blue-300' : 'hover:border-blue-200'
                                        }`}
                                >
                                    <div className="flex items-start justify-between mb-3">
                                        <div>
                                            <h3 className="font-bold text-slate-900">
                                                {invoice.patient.firstName} {invoice.patient.lastName}
                                            </h3>
                                            <p className="text-sm text-slate-500">
                                                {invoice.appointment.reservationNumber} • {invoice.patient.mRN}
                                            </p>
                                        </div>
                                        <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-100 text-amber-800">
                                            {t('payment.status.partiallyPaid', { defaultValue: 'Partially Paid' })}
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-3 gap-3 text-sm mb-3">
                                        <div>
                                            <span className="text-slate-500 block text-xs">{t('installments.card.total', { defaultValue: 'Total' })}</span>
                                            <span className="font-bold text-slate-900">EGP {Number(invoice.amount).toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block text-xs">{t('installments.card.paid', { defaultValue: 'Paid' })}</span>
                                            <span className="font-bold text-green-700">EGP {Number(invoice.paidAmount).toFixed(2)}</span>
                                        </div>
                                        <div>
                                            <span className="text-slate-500 block text-xs">{t('installments.card.remaining', { defaultValue: 'Remaining' })}</span>
                                            <span className="font-bold text-red-600">EGP {invoiceRemaining.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {/* Progress bar */}
                                    <div className="w-full bg-slate-200 rounded-full h-2">
                                        <div
                                            className="bg-green-500 h-2 rounded-full transition-all"
                                            style={{ width: `${paidPercent}%` }}
                                        />
                                    </div>

                                    <div className="mt-3 flex gap-4 text-xs text-slate-500">
                                        <span>{invoice.appointment.clinic.name}</span>
                                        <span>•</span>
                                        <span>{invoice.appointment.doctor.name}</span>
                                        <span>•</span>
                                        <span>{new Date(invoice.appointment.startTime).toLocaleDateString()}</span>
                                    </div>
                                </div>
                            );
                        })
                    )}
                </div>

                {/* Payment Panel */}
                {selectedInvoice && (
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-xl shadow-sm border p-5 sticky top-4 space-y-4">
                            <h3 className="font-bold text-lg text-slate-900 flex items-center gap-2">
                                <CreditCard className="h-5 w-5 text-blue-600" />
                                {t('installments.collectPayment', { defaultValue: 'Collect Payment' })}
                            </h3>

                            {/* Patient summary */}
                            <div className="bg-slate-50 rounded-lg p-3 text-sm space-y-1">
                                <p className="font-semibold text-slate-900">
                                    {selectedInvoice.patient.firstName} {selectedInvoice.patient.lastName}
                                </p>
                                <p className="text-slate-500">{selectedInvoice.appointment.reservationNumber}</p>
                            </div>

                            {/* Amount summary */}
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-slate-500">{t('installments.card.total', { defaultValue: 'Total' })}</span>
                                    <span className="font-bold">EGP {Number(selectedInvoice.amount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-slate-500">{t('installments.card.paid', { defaultValue: 'Paid' })}</span>
                                    <span className="font-bold text-green-700">EGP {Number(selectedInvoice.paidAmount).toFixed(2)}</span>
                                </div>
                                <div className="flex justify-between border-t pt-2">
                                    <span className="font-semibold text-red-600">{t('installments.card.remaining', { defaultValue: 'Remaining' })}</span>
                                    <span className="font-bold text-red-600">EGP {remaining.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Payment input */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1.5">
                                    {t('installments.paymentAmountLabel', { defaultValue: 'Payment Amount' })}
                                </label>
                                <div className="relative">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">EGP</span>
                                    <input
                                        type="number"
                                        min="0.01"
                                        max={remaining}
                                        step="0.01"
                                        value={paymentAmount}
                                        onChange={(e) => setPaymentAmount(e.target.value)}
                                        placeholder={remaining.toFixed(2)}
                                        className="w-full pl-12 pr-4 py-2.5 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-lg font-bold"
                                    />
                                </div>
                                {/* Quick fill buttons */}
                                <div className="flex gap-2 mt-2">
                                    <button
                                        onClick={() => setPaymentAmount(remaining.toFixed(2))}
                                        className="flex-1 text-xs py-1.5 px-2 bg-blue-50 text-blue-700 rounded-md hover:bg-blue-100 transition-colors font-medium"
                                    >
                                        {t('installments.payFullRemaining', { defaultValue: 'Pay Full Remaining' })}
                                    </button>
                                    <button
                                        onClick={() => setPaymentAmount((remaining / 2).toFixed(2))}
                                        className="flex-1 text-xs py-1.5 px-2 bg-slate-50 text-slate-700 rounded-md hover:bg-slate-100 transition-colors font-medium"
                                    >
                                        {t('installments.payHalf', { defaultValue: 'Pay Half' })}
                                    </button>
                                </div>
                            </div>

                            {/* After entering amount - show new remaining */}
                            {paymentAmount && parseFloat(paymentAmount) > 0 && (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-amber-700">{t('installments.newRemaining', { defaultValue: 'New Remaining After Payment' })}</span>
                                        <span className="font-bold text-amber-900">
                                            EGP {(remaining - parseFloat(paymentAmount)).toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            )}

                            <button
                                onClick={handleCollectPayment}
                                disabled={paying || !paymentAmount}
                                className="w-full py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors font-bold text-base flex items-center justify-center gap-2"
                            >
                                {paying ? (
                                    <>
                                        <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full" />
                                        {t('installments.collecting', { defaultValue: 'Collecting...' })}
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="h-5 w-5" />
                                        {t('installments.collectBtn', { defaultValue: 'Collect Payment' })}
                                    </>
                                )}
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
