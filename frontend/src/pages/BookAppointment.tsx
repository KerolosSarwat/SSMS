import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate as useRouteNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import BookingSelection from '@/components/booking/BookingSelection';
import BookingConfirmation from '@/components/booking/BookingConfirmation';
import type { BookingData } from '@/services/bookingService';

export default function BookAppointment() {
    const [bookingData, setBookingData] = useState<BookingData>({});
    const [isConfirmationModalOpen, setIsConfirmationModalOpen] = useState(false);
    const navigate = useRouteNavigate();
    const { t } = useTranslation();

    const handleCancel = () => {
        navigate('/dashboard');
    };

    const updateBookingData = (data: Partial<BookingData>) => {
        setBookingData({ ...bookingData, ...data });
    };

    return (
        <div className="max-w-6xl mx-auto pb-12">
            {/* Header */}
            <div className="mb-8 border-b pb-6">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('booking.title')}</h1>
                <p className="text-slate-600">{t('booking.subtitle')}</p>
            </div>

            {/* Form Content */}
            <div className="mb-6">
                <BookingSelection
                    bookingData={bookingData}
                    onUpdate={updateBookingData}
                    onNext={() => setIsConfirmationModalOpen(true)}
                    onCancel={handleCancel}
                />
            </div>

            {/* Confirmation Modal */}
            {isConfirmationModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b bg-slate-50 print:hidden">
                            <h2 className="text-xl font-bold text-slate-900">{t('booking.steps.confirmationTitle', { defaultValue: 'Confirm Booking' })}</h2>
                            <button
                                onClick={() => setIsConfirmationModalOpen(false)}
                                className="p-2 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>
                        
                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto flex-1">
                            <BookingConfirmation
                                bookingData={bookingData}
                                onBack={() => setIsConfirmationModalOpen(false)}
                                onComplete={() => {
                                    // Optionally stay in modal for "Print Receipt", 
                                    // or handle success state inside BookingConfirmation.
                                }}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
