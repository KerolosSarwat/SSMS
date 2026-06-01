import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { bookingService } from '@/services/bookingService';
import PrintableTicket from './PrintableTicket';
import { CheckCircle, AlertCircle, Printer, Home, Plus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import type { BookingData } from '@/services/bookingService';
import { getExternalParties, type ExternalParty } from '@/services/externalParty.service';

interface BookingConfirmationProps {
    bookingData: BookingData;
    onBack: () => void;
    onComplete: () => void;
}

export default function BookingConfirmation({
    bookingData,
    onBack,
    onComplete,
}: BookingConfirmationProps) {
    const [loading, setLoading] = useState(false);
    const [confirmedBooking, setConfirmedBooking] = useState<any>(null);
    const [error, setError] = useState('');
    const [discountDetails, setDiscountDetails] = useState<{ rate: number; amount: number; finalPrice: number } | null>(null);
    const [paidAmount, setPaidAmount] = useState<string>(
        () => (bookingData.services?.reduce((sum, s) => {
            const qty = (bookingData.serviceQuantities || {})[s.id] || 1;
            return sum + Number(s.price) * qty;
        }, 0) || 0).toFixed(2)
    );
    const navigate = useNavigate();
    const { t } = useTranslation();

    const totalPrice = bookingData.services?.reduce((sum, s) => {
        const qty = (bookingData.serviceQuantities || {})[s.id] || 1;
        return sum + Number(s.price) * qty;
    }, 0) || 0;

    useEffect(() => {
        if (bookingData.externalPartyId && totalPrice > 0) {
            calculateDiscount();
        }
    }, [bookingData]);

    // When discount details load, update the default paidAmount to the discounted price
    useEffect(() => {
        if (discountDetails) {
            setPaidAmount(discountDetails.finalPrice.toFixed(2));
        }
    }, [discountDetails]);

    const calculateDiscount = async () => {
        try {
            const parties = await getExternalParties();
            const party = parties.find((p: ExternalParty) => p.id === Number(bookingData.externalPartyId));

            if (party && totalPrice > 0) {
                const rate = Number(party.discountRate);
                const amount = (totalPrice * rate) / 100;
                const finalPrice = totalPrice - amount;
                setDiscountDetails({ rate, amount, finalPrice });
            }
        } catch (err) {
            console.error('Failed to calculate discount', err);
        }
    };

    const handleConfirm = async () => {
        try {
            setLoading(true);
            setError('');

            const paidValue = paidAmount ? parseFloat(paidAmount) : undefined;
            const finalTotal = discountDetails ? discountDetails.finalPrice : totalPrice;

            if (paidValue !== undefined && paidValue > finalTotal) {
                setError(t('payment.exceedsTotal', { defaultValue: 'Paid amount cannot exceed the total amount' }));
                setLoading(false);
                return;
            }

            const result = await bookingService.createBooking({
                ...bookingData,
                paidAmount: paidValue,
            });
            console.log('Booking confirmed:', {
                hasExternalParty: !!result.patient?.externalParty,
                externalPartyName: result.patient?.externalParty?.name,
                discountRate: result.patient?.externalParty?.discountRate,
                servicesCount: result.services?.length,
                invoice: result.invoice,
            });
            setConfirmedBooking(result);
            onComplete();
        } catch (err: any) {
            setError(err.response?.data?.error || err.message || 'Failed to book appointment');
        } finally {
            setLoading(false);
        }
    };

    const handlePrint = () => {
        window.print();
    };

    if (confirmedBooking) {
        const confirmedTotal = confirmedBooking.services?.reduce(
            (sum: number, as: any) => sum + Number(as.price) * (as.quantity || 1), 0
        ) || 0;

        return (
            <div className="text-center space-y-6">
                <style>{`
                    @media print {
                        body * {
                            visibility: hidden;
                        }
                        .printable-ticket, .printable-ticket * {
                            visibility: visible;
                        }
                        .printable-ticket {
                            position: absolute;
                            left: 0;
                            top: 0;
                            width: 100%;
                        }
                    }
                `}</style>
                <div className="flex justify-center mb-4">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                        <CheckCircle className="h-10 w-10 text-green-600" />
                    </div>
                </div>
                <h2 className="text-3xl font-bold text-slate-900">{t('booking.confirmation.successTitle')}</h2>
                <p className="text-slate-600 max-w-md mx-auto">
                    {t('booking.confirmation.successMessage')}
                </p>

                {/* Printable Ticket Component (Hidden in UI, visible in Print) */}
                <div className="hidden print:block printable-ticket">
                    <PrintableTicket booking={confirmedBooking} />
                </div>

                {/* Ticket Preview Card */}
                <div className="max-w-md mx-auto bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden text-left mb-8">
                    <div className="bg-slate-50 border-b border-slate-100 p-4 flex justify-between items-center">
                        <h3 className="font-semibold text-slate-900">{t('booking.confirmation.ticketPreview')}</h3>
                        <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                            {t('booking.confirmation.confirmed')}
                        </span>
                    </div>

                    {confirmedBooking.queueNumber !== undefined && confirmedBooking.queueNumber !== null && (
                        <div className="bg-blue-50 border-b border-blue-100 p-4 text-center">
                            <p className="text-xs text-blue-600 uppercase tracking-widest font-semibold mb-1">
                                {t('booking.ticket.queueNumber', { defaultValue: 'Queue Number' })}
                            </p>
                            <p className="text-4xl font-black text-blue-700">
                                {confirmedBooking.queueNumber}
                            </p>
                        </div>
                    )}
                    <div className="p-6 space-y-4">
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                {t('reservations.table.patient')}
                            </p>
                            <p className="font-medium text-slate-900">
                                {confirmedBooking.patient.firstName} {confirmedBooking.patient.lastName}
                            </p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                    {t('reservations.table.doctor')}
                                </p>
                                <p className="font-medium text-slate-900">{confirmedBooking.doctor.name}</p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                    {t('reservations.table.clinic')}
                                </p>
                                <p className="font-medium text-slate-900">{confirmedBooking.clinic.name}</p>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                {t('reservations.table.service')}
                            </p>
                            <ul className="space-y-1">
                                {confirmedBooking.services?.map((as: any) => (
                                    <li key={as.id} className="flex justify-between text-sm">
                                        <span className="text-slate-900">
                                            {as.service.name}{(as.quantity || 1) > 1 ? ` ×${as.quantity}` : ''}
                                        </span>
                                        <span className="text-slate-600">{(Number(as.price) * (as.quantity || 1)).toFixed(2)} جنيه</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                    {t('reservations.table.dateTime')}
                                </p>
                                <p className="font-medium text-slate-900">
                                    {new Date(confirmedBooking.startTime).toLocaleDateString()}
                                </p>
                                <p className="text-sm text-slate-600">
                                    {new Date(confirmedBooking.startTime).toLocaleTimeString([], {
                                        hour: '2-digit',
                                        minute: '2-digit',
                                    })}
                                </p>
                            </div>
                            <div>
                                <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                    {t('reservations.table.number')}
                                </p>
                                <p className="font-mono font-medium text-slate-900">
                                    {confirmedBooking.reservationNumber}
                                </p>
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">
                                {t('reservations.table.price')}
                            </p>
                            {confirmedBooking.patient?.externalParty ? (
                                <div>
                                    <span className="line-through text-slate-400 text-sm mr-2">
                                        {confirmedTotal.toFixed(2)} جنيه
                                    </span>
                                    <span className="font-bold text-green-600">
                                        {(confirmedTotal * (1 - Number(confirmedBooking.patient.externalParty.discountRate) / 100)).toFixed(2)} جنيه
                                    </span>
                                    <p className="text-xs text-green-600 mt-1">
                                        {confirmedBooking.patient.externalParty.name} ({Number(confirmedBooking.patient.externalParty.discountRate)}% {t('booking.confirmation.discount')})
                                    </p>
                                </div>
                            ) : (
                                <p className="font-medium text-slate-900">
                                    {confirmedTotal.toFixed(2)} جنيه
                                </p>
                            )}
                        </div>
                        {/* Partial Payment Info */}
                        {confirmedBooking.invoice && confirmedBooking.invoice.paidAmount > 0 && (
                            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-2">
                                <p className="text-xs text-amber-700 uppercase tracking-wider mb-2 font-semibold">
                                    {t('payment.partialPayment', { defaultValue: 'Payment Details' })}
                                </p>
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-amber-700">{t('payment.paidAmount', { defaultValue: 'Amount Paid' })}:</span>
                                    <span className="font-bold text-green-700">EGP {Number(confirmedBooking.invoice.paidAmount).toFixed(2)}</span>
                                </div>
                                {Number(confirmedBooking.invoice.paidAmount) < Number(confirmedBooking.invoice.amount) && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-amber-700">{t('payment.remainingBalance', { defaultValue: 'Remaining Balance' })}:</span>
                                        <span className="font-bold text-red-600">
                                            EGP {(Number(confirmedBooking.invoice.amount) - Number(confirmedBooking.invoice.paidAmount)).toFixed(2)}
                                        </span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm mt-1">
                                    <span className="text-amber-700">{t('payment.statusLabel', { defaultValue: 'Status' })}:</span>
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${confirmedBooking.invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                        confirmedBooking.invoice.status === 'PARTIALLY_PAID' ? 'bg-amber-100 text-amber-800' :
                                            'bg-slate-100 text-slate-800'
                                        }`}>
                                        {confirmedBooking.invoice.status === 'PAID' ? t('payment.status.paid', { defaultValue: 'Paid' }) :
                                            confirmedBooking.invoice.status === 'PARTIALLY_PAID' ? t('payment.status.partiallyPaid', { defaultValue: 'Partially Paid' }) :
                                                t('payment.status.pending', { defaultValue: 'Pending' })}
                                    </span>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                    <Button onClick={handlePrint} variant="outline" className="gap-2">
                        <Printer className="h-4 w-4" />
                        {t('booking.buttons.printTicket')}
                    </Button>
                    <Button onClick={() => window.location.reload()} variant="outline" className="gap-2">
                        <Plus className="h-4 w-4" />
                        {t('booking.buttons.bookAnother')}
                    </Button>
                    <Button onClick={() => navigate('/dashboard')} className="bg-blue-600 hover:bg-blue-700 gap-2">
                        <Home className="h-4 w-4" />
                        {t('booking.buttons.dashboard')}
                    </Button>
                </div>
            </div>
        );
    }

    return (
        <div>
            <div className="bg-slate-50 rounded-lg p-6 mb-8 border border-slate-200">
                <h3 className="font-semibold text-slate-900 mb-4 text-lg">{t('booking.confirmation.summaryTitle')}</h3>
                <dl className="grid grid-cols-1 md:grid-cols-2 gap-x-4 gap-y-6">
                    <div>
                        <dt className="text-sm text-slate-500">{t('reservations.table.patient')}</dt>
                        <dd className="text-slate-900 font-medium">
                            {bookingData.patientFirstName} {bookingData.patientLastName}
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-slate-500">{t('booking.patient.dob')}</dt>
                        <dd className="text-slate-900 font-medium">{bookingData.patientDateOfBirth}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-slate-500">{t('reservations.table.clinic')}</dt>
                        <dd className="text-slate-900 font-medium">{bookingData.clinicName}</dd>
                    </div>
                    <div>
                        <dt className="text-sm text-slate-500">{t('reservations.table.doctor')}</dt>
                        <dd className="text-slate-900 font-medium">{bookingData.doctorName}</dd>
                    </div>
                    <div className="md:col-span-2">
                        <dt className="text-sm text-slate-500 mb-2">{t('reservations.table.service')}</dt>
                        <dd>
                            <ul className="space-y-1 border border-slate-200 rounded-lg overflow-hidden">
                                {bookingData.services?.map((service) => {
                                    const qty = (bookingData.serviceQuantities || {})[service.id] || 1;
                                    const lineTotal = Number(service.price) * qty;
                                    return (
                                        <li key={service.id} className="flex justify-between px-3 py-2 bg-white even:bg-slate-50">
                                            <span className="text-slate-900 font-medium">
                                                {service.name}{qty > 1 ? ` ×${qty}` : ''}
                                            </span>
                                            <span className="text-slate-600">{lineTotal.toFixed(2)} جنيه</span>
                                        </li>
                                    );
                                })}
                            </ul>
                        </dd>
                    </div>
                    <div>
                        <dt className="text-sm text-slate-500">{t('reservations.table.price')}</dt>
                        <dd className="text-slate-900 font-medium">
                            {discountDetails ? (
                                <div>
                                    <span className="line-through text-gray-400 mr-2">
                                        {totalPrice.toFixed(2)} جنيه
                                    </span>
                                    <span className="text-green-600 font-bold">
                                        {discountDetails.finalPrice.toFixed(2)} جنيه
                                    </span>
                                    <span className="text-xs text-green-600 block">
                                        ({t('booking.confirmation.discount')}: {discountDetails.rate}%)
                                    </span>
                                </div>
                            ) : (
                                <span>{totalPrice.toFixed(2)} جنيه</span>
                            )}
                        </dd>
                    </div>
                    {(bookingData.patientPhone || bookingData.patientEmail) && (
                        <div>
                            <dt className="text-sm text-slate-500">{t('booking.confirmation.contact')}</dt>
                            <dd className="text-slate-900 font-medium truncate">
                                {bookingData.patientPhone}
                                {bookingData.patientPhone && bookingData.patientEmail && ' • '}
                                {bookingData.patientEmail}
                            </dd>
                        </div>
                    )}

                    {/* Partial Payment Input */}
                    <div className="md:col-span-2">
                        <dt className="text-sm text-slate-500 mb-2">
                            {t('payment.paidAmount', { defaultValue: 'Amount Paid' })}
                            <span className="text-xs text-slate-400 ml-1">({t('payment.partialNote', { defaultValue: 'Lower to set as installment' })})</span>
                        </dt>
                        <dd>
                            <div className="flex items-center gap-3">
                                <div className="relative flex-1 max-w-xs">
                                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-medium">EGP</span>
                                    <input
                                        type="number"
                                        min="0"
                                        max={discountDetails ? discountDetails.finalPrice : totalPrice}
                                        step="0.01"
                                        value={paidAmount}
                                        onChange={(e) => setPaidAmount(e.target.value)}
                                        placeholder="0.00"
                                        className="w-full pl-12 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    />
                                </div>
                            </div>
                            {paidAmount && parseFloat(paidAmount) > 0 && (
                                <div className="mt-2 p-3 bg-amber-50 border border-amber-200 rounded-lg">
                                    <div className="flex justify-between text-sm">
                                        <span className="text-amber-700 font-medium">{t('payment.remainingBalance', { defaultValue: 'Remaining Balance' })}:</span>
                                        <span className="font-bold text-amber-900">
                                            EGP {((discountDetails ? discountDetails.finalPrice : totalPrice) - parseFloat(paidAmount)).toFixed(2)}
                                        </span>
                                    </div>
                                    <p className="text-xs text-amber-600 mt-1">
                                        {t('payment.installmentNote', { defaultValue: 'The remaining amount will be recorded as an installment.' })}
                                    </p>
                                </div>
                            )}
                        </dd>
                    </div>
                </dl>
            </div>

            {error && (
                <div className="mb-6 p-4 bg-red-50 text-red-600 rounded-lg flex items-center gap-2">
                    <AlertCircle className="h-5 w-5" />
                    {error}
                </div>
            )}

            {/* Buttons */}
            <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={onBack} disabled={loading}>
                    {t('booking.buttons.back')}
                </Button>
                <Button
                    type="button"
                    onClick={handleConfirm}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700 w-40"
                >
                    {loading ? 'Processing...' : t('booking.buttons.confirm')}
                </Button>
            </div>
        </div>
    );
}
