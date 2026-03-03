import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate as useRouteNavigate } from 'react-router-dom';
import { CheckCircle } from 'lucide-react';
import BookingSelection from '@/components/booking/BookingSelection';
import BookingConfirmation from '@/components/booking/BookingConfirmation';
import type { BookingData } from '@/services/bookingService';

export default function BookAppointment() {
    const [currentStep, setCurrentStep] = useState(1);
    const [bookingData, setBookingData] = useState<BookingData>({});
    const navigate = useRouteNavigate();
    const { t } = useTranslation();

    const steps = [
        { number: 1, title: t('booking.steps.selection') },
        { number: 2, title: t('booking.steps.confirmation') },
    ];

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

            {/* Progress Bar */}
            <div className="mb-8 max-w-md mx-auto">
                <div className="flex items-center justify-between">
                    {steps.map((step, index) => (
                        <div key={step.number} className="flex items-center flex-1 last:flex-none">
                            <div className="flex items-center gap-3">
                                <div
                                    className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${currentStep > step.number
                                        ? 'bg-green-500 text-white'
                                        : currentStep === step.number
                                            ? 'bg-blue-600 text-white shadow-md'
                                            : 'bg-slate-200 text-slate-500'
                                        }`}
                                >
                                    {currentStep > step.number ? (
                                        <CheckCircle className="h-5 w-5" />
                                    ) : (
                                        step.number
                                    )}
                                </div>
                                <span
                                    className={`text-sm font-semibold hidden sm:block ${currentStep >= step.number ? 'text-slate-900' : 'text-slate-400'
                                        }`}
                                >
                                    {step.title}
                                </span>
                            </div>
                            {index < steps.length - 1 && (
                                <div
                                    className={`h-0.5 w-16 mx-4 transition-all ${currentStep > step.number ? 'bg-green-500' : 'bg-slate-200'
                                        }`}
                                />
                            )}
                        </div>
                    ))}
                </div>
            </div>

            {/* Step Content */}
            <div className="mb-6">
                {currentStep === 1 && (
                    <BookingSelection
                        bookingData={bookingData}
                        onUpdate={updateBookingData}
                        onNext={() => setCurrentStep(2)}
                        onCancel={handleCancel}
                    />
                )}

                {currentStep === 2 && (
                    <div className="bg-white rounded-xl shadow-lg border border-slate-200 p-8 max-w-3xl mx-auto">
                        <BookingConfirmation
                            bookingData={bookingData}
                            onBack={() => setCurrentStep(1)}
                            onComplete={() => {
                                // Handled in component
                            }}
                        />
                    </div>
                )}
            </div>
        </div>
    );
}
