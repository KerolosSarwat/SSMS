import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Calendar as CalendarIcon, Stethoscope, X, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { bookingService, type ServiceItem, type BookingData } from '@/services/bookingService';
import { getExternalParties, type ExternalParty } from '@/services/externalParty.service';
import { format } from 'date-fns';

interface BookingSelectionProps {
    bookingData: BookingData;
    onUpdate: (data: Partial<BookingData>) => void;
    onNext: () => void;
    onCancel: () => void;
}

export default function BookingSelection({ bookingData, onUpdate, onNext, onCancel }: BookingSelectionProps) {
    const { t } = useTranslation();

    // Data lists
    const [clinics, setClinics] = useState<{ id: number; name: string }[]>([]);
    const [doctors, setDoctors] = useState<{ id: number; name: string }[]>([]);
    const [services, setServices] = useState<ServiceItem[]>([]);
    const [externalParties, setExternalParties] = useState<ExternalParty[]>([]);

    // Refs for focus management
    const lastNameRef = useRef<HTMLInputElement>(null);

    // Local UI states
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showOptional, setShowOptional] = useState(false);
    const [isDoctorModalOpen, setIsDoctorModalOpen] = useState(false);
    const [isServiceModalOpen, setIsServiceModalOpen] = useState(false);

    // Search terms for services/supplies
    const [serviceSearchTerm, setServiceSearchTerm] = useState('');
    const [supplySearchTerm, setSupplySearchTerm] = useState('');

    // Fetch initial data
    useEffect(() => {
        bookingService.getClinics().then(setClinics).catch(console.error);
        getExternalParties().then(setExternalParties).catch(console.error);
    }, []);

    // Auto-set startTime to current timestamp on mount (appointments are always for today)
    useEffect(() => {
        onUpdate({ startTime: new Date().toISOString() });
    }, []);

    // Fetch cascade data when clinic changes
    useEffect(() => {
        if (bookingData.clinicId) {
            bookingService.getDoctorsByClinic(bookingData.clinicId).then(setDoctors).catch(console.error);
            bookingService.getServicesByClinic(bookingData.clinicId).then(setServices).catch(console.error);
        } else {
            setDoctors([]);
            setServices([]);
        }
    }, [bookingData.clinicId]);

    // Split and filter services and supplies
    const medicalServices = services.filter(s => s.type !== 'SUPPLY'); // Default to SERVICE if no type
    const suppliesList = services.filter(s => s.type === 'SUPPLY');

    const filteredServices = medicalServices.filter(s =>
        s.name.toLowerCase().includes(serviceSearchTerm.toLowerCase())
    );
    const filteredSupplies = suppliesList.filter(s =>
        s.name.toLowerCase().includes(supplySearchTerm.toLowerCase())
    );

    const handleServiceToggle = (service: ServiceItem) => {
        const currentServiceIds = bookingData.serviceIds || [];
        const currentServices = bookingData.services || [];
        const currentQuantities = bookingData.serviceQuantities || {};

        let newIds: number[];
        let newServices: ServiceItem[];
        let newQuantities = { ...currentQuantities };

        if (currentServiceIds.includes(service.id)) {
            newIds = currentServiceIds.filter(id => id !== service.id);
            newServices = currentServices.filter(s => s.id !== service.id);
            delete newQuantities[service.id];
        } else {
            newIds = [...currentServiceIds, service.id];
            newServices = [...currentServices, service];
            // Supplies start at quantity 1; services don't need a quantity entry
            if (service.type === 'SUPPLY') {
                newQuantities[service.id] = 1;
            }
        }

        onUpdate({ serviceIds: newIds, services: newServices, serviceQuantities: newQuantities });
    };

    const handleSupplyQuantityChange = (serviceId: number, delta: number) => {
        const currentQuantities = bookingData.serviceQuantities || {};
        const current = currentQuantities[serviceId] || 1;
        const next = Math.max(1, current + delta);
        onUpdate({ serviceQuantities: { ...currentQuantities, [serviceId]: next } });
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};
        if (!bookingData.patientFirstName?.trim()) newErrors.firstName = t('booking.patient.errors.firstName');
        if (!bookingData.patientLastName?.trim()) newErrors.lastName = t('booking.patient.errors.lastName');
        if (!bookingData.clinicId) newErrors.clinicId = 'Select a clinic';
        if (!bookingData.doctorId) newErrors.doctorId = 'Select a doctor';
        if (!bookingData.serviceIds?.length) newErrors.serviceIds = 'Select at least one service';
        // startTime is always auto-set to today on mount — no user selection needed

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleNextClick = () => {
        // Guarantee startTime is always set even if the effect hasn't fired yet
        if (!bookingData.startTime) {
            onUpdate({ startTime: new Date().toISOString() });
        }
        if (validate()) {
            onNext();
        } else {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const totalPrice = (bookingData.services || []).reduce((sum, s) => {
        const qty = (bookingData.serviceQuantities || {})[s.id] || 1;
        return sum + Number(s.price) * qty;
    }, 0);
    const selectedParty = externalParties.find(p => p.id === bookingData.externalPartyId);
    const discountRate = selectedParty ? Number(selectedParty.discountRate) : 0;
    const finalTotal = totalPrice * (1 - discountRate / 100);

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            {/* Left Column: Form & Selection */}
            <div className="flex-1 space-y-8">

                {/* Section 1: Patient Information */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-xl font-bold text-slate-900 mb-4 inline-flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm">1</span>
                        {t('booking.steps.patient')}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.firstName')} *</label>
                            <input
                                type="text"
                                value={bookingData.patientFirstName || ''}
                                onChange={(e) => onUpdate({ patientFirstName: e.target.value })}
                                onKeyDown={(e) => {
                                    if (e.key === ' ' && bookingData.patientFirstName?.trim()) {
                                        e.preventDefault();
                                        lastNameRef.current?.focus();
                                    }
                                }}
                                className={`w-full p-2 border rounded-lg ${errors.firstName ? 'border-red-500' : 'border-slate-300'}`}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.lastName')} *</label>
                            <input
                                type="text"
                                ref={lastNameRef}
                                value={bookingData.patientLastName || ''}
                                onChange={(e) => onUpdate({ patientLastName: e.target.value })}
                                className={`w-full p-2 border rounded-lg ${errors.lastName ? 'border-red-500' : 'border-slate-300'}`}
                            />
                        </div>
                    </div>

                    {/* Optional fields toggle */}
                    <button
                        type="button"
                        onClick={() => setShowOptional(v => !v)}
                        className="mt-3 flex items-center gap-1 text-sm text-blue-600 hover:text-blue-800 font-medium select-none"
                    >
                        <svg
                            className={`w-4 h-4 transition-transform duration-200 ${showOptional ? 'rotate-180' : ''}`}
                            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}
                        >
                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                        </svg>
                        {showOptional
                            ? t('booking.patient.hideOptional', { defaultValue: 'Hide optional details' })
                            : t('booking.patient.showOptional', { defaultValue: 'Add phone & date of birth (optional)' })
                        }
                    </button>

                    {/* Collapsible: phone + DOB */}
                    {showOptional && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-3 pt-3 border-t border-slate-100">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.phone')}</label>
                                <input
                                    type="tel"
                                    value={bookingData.patientPhone || ''}
                                    onChange={(e) => onUpdate({ patientPhone: e.target.value })}
                                    className="w-full p-2 border border-slate-300 rounded-lg"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.dob')}</label>
                                <input
                                    type="date"
                                    value={bookingData.patientDateOfBirth || ''}
                                    onChange={(e) => onUpdate({ patientDateOfBirth: e.target.value })}
                                    className="w-full p-2 border border-slate-300 rounded-lg"
                                />
                            </div>
                        </div>
                    )}

                    {/* External party — always visible */}
                    <div className="mt-3 pt-3 border-t border-slate-100">
                        <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.externalParty')}</label>
                        <select
                            value={bookingData.externalPartyId || ''}
                            onChange={(e) => onUpdate({ externalPartyId: e.target.value ? Number(e.target.value) : undefined })}
                            className="w-full p-2 border border-slate-300 rounded-lg bg-white"
                        >
                            <option value="">{t('booking.patient.externalPartyPlaceholder')}</option>
                            {externalParties.map((party) => (
                                <option key={party.id} value={party.id}>
                                    {party.name} ({party.discountRate}% {t('admin.externalParties.off')})
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Section 2: Clinic & Doctor Selection */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <h2 className="text-xl font-bold text-slate-900 mb-6 inline-flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm">2</span>
                        {t('booking.steps.clinic')} &amp; {t('booking.steps.doctor')}
                    </h2>

                    <div className="space-y-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-4">{t('booking.clinic.chooseClinic')}</label>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {clinics.map(c => (
                                    <div
                                        key={c.id}
                                        onClick={() => {
                                            onUpdate({
                                                clinicId: c.id,
                                                clinicName: c.name,
                                                doctorId: undefined,
                                                doctorName: undefined,
                                                serviceIds: [],
                                                services: [],
                                                startTime: undefined
                                            });
                                            setIsDoctorModalOpen(true);
                                        }}
                                        className={`cursor-pointer group relative p-4 rounded-xl border-2 transition-all duration-200 hover:shadow-md ${bookingData.clinicId === c.id
                                            ? 'border-blue-500 bg-blue-50/50'
                                            : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                                            }`}
                                    >
                                        <div className="flex flex-col items-center text-center gap-3">
                                            <div className={`p-3 rounded-full transition-transform duration-200 group-hover:scale-110 ${bookingData.clinicId === c.id
                                                ? 'bg-blue-600 text-white'
                                                : 'bg-slate-100 text-slate-500 group-hover:bg-blue-100 group-hover:text-blue-600'
                                                }`}>
                                                <Stethoscope className="h-6 w-6" />
                                            </div>
                                            <span className={`font-bold text-sm tracking-tight ${bookingData.clinicId === c.id ? 'text-blue-700' : 'text-slate-700'}`}>
                                                {c.name}
                                            </span>
                                        </div>
                                        {bookingData.clinicId === c.id && (
                                            <div className="absolute top-2 right-2">
                                                <div className="bg-blue-600 rounded-full p-0.5">
                                                    <Check className="h-3 w-3 text-white" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                            {errors.clinicId && <p className="text-red-500 text-sm mt-2">{errors.clinicId}</p>}
                        </div>

                        {bookingData.doctorName && (
                            <div className="pt-4 border-t border-slate-100 grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('booking.doctor.chooseSpecialist')}</label>
                                    <div className="flex items-center gap-3 p-3 rounded-lg border border-blue-200 bg-blue-50 text-blue-700">
                                        <User className="h-5 w-5" />
                                        <span className="font-bold flex-1">{bookingData.doctorName}</span>
                                        <button
                                            type="button"
                                            onClick={() => setIsDoctorModalOpen(true)}
                                            className="text-xs text-blue-600 hover:underline font-medium"
                                        >
                                            {t('common.edit', { defaultValue: 'Change' })}
                                        </button>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-2">{t('booking.service.servicesAndSupplies')}</label>
                                    <div className={`p-3 rounded-lg border flex items-center gap-3 transition-colors ${bookingData.services?.length ? 'border-teal-200 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-500 bg-slate-50'}`}>
                                        <div className="flex-1 overflow-hidden">
                                            {bookingData.services?.length ? (
                                                <p className="font-bold truncate">
                                                    {bookingData.services.length} {t('booking.confirmation.services')} {t('common.selected', { defaultValue: 'selected' })}
                                                </p>
                                            ) : (
                                                <p className="text-sm italic">{t('booking.service.noServicesAdded')}</p>
                                            )}
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => setIsServiceModalOpen(true)}
                                            className={`text-xs font-medium hover:underline ${bookingData.services?.length ? 'text-teal-600' : 'text-blue-600'}`}
                                        >
                                            {bookingData.services?.length ? t('common.edit', { defaultValue: 'Edit' }) : t('common.add', { defaultValue: 'Add' })}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {errors.serviceIds && <p className="text-red-500 text-sm mt-3">{errors.serviceIds}</p>}
                </div>

                {/* Time selection removed */}

            </div>

            {/* Right Column: Summary Panel */}
            <div className="lg:w-80 shrink-0">
                {/* ... existing summary panel ... */}
                <div className="bg-white rounded-xl shadow-lg border border-slate-200 sticky top-6 overflow-hidden">
                    <div className="bg-blue-600 p-4 text-white">
                        <h3 className="font-bold text-lg flex items-center gap-2">
                            <Check className="h-5 w-5" />
                            {t('booking.confirmation.summaryTitle')}
                        </h3>
                    </div>

                    <div className="p-5 space-y-6">
                        {/* Doctor & Clinic */}
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{t('booking.confirmation.specialist')}</h4>
                            {bookingData.doctorName ? (
                                <div>
                                    <p className="font-bold text-slate-900">{bookingData.doctorName}</p>
                                    <p className="text-sm text-slate-600">{bookingData.clinicName}</p>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 italic">{t('booking.confirmation.notSelected')}</p>
                            )}
                        </div>

                        {/* Date */}
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{t('booking.confirmation.schedule')}</h4>
                            {bookingData.startTime ? (
                                <div className="flex items-center gap-2 text-sm text-slate-700">
                                    <CalendarIcon className="h-4 w-4" />
                                    <span>{format(new Date(bookingData.startTime), 'EEEE, MMM d, yyyy')}</span>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 italic">{t('booking.confirmation.notScheduled')}</p>
                            )}
                        </div>

                        {/* Services */}
                        <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">{t('booking.confirmation.services')}</h4>
                            {bookingData.services && bookingData.services.length > 0 ? (
                                <div className="space-y-2">
                                    {bookingData.services.map(s => {
                                        const qty = (bookingData.serviceQuantities || {})[s.id] || 1;
                                        const lineTotal = Number(s.price) * qty;
                                        return (
                                            <div key={s.id} className="flex justify-between text-sm">
                                                <span className="text-slate-700">
                                                    {s.name}{qty > 1 ? ` ×${qty}` : ''}
                                                </span>
                                                <span className="font-medium text-slate-900">{lineTotal.toFixed(2)} جنيه</span>
                                            </div>
                                        );
                                    })}
                                    <div className="pt-3 mt-3 border-t border-slate-100">
                                        {discountRate > 0 && (
                                            <div className="flex justify-between text-sm text-green-600 mb-1">
                                                <span>{t('booking.confirmation.discount')} ({discountRate}%)</span>
                                                <span>-{(totalPrice * (discountRate / 100)).toFixed(2)} جنيه</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-bold text-lg text-blue-900">
                                            <span>{t('booking.confirmation.estTotal')}</span>
                                            <span>{finalTotal.toFixed(2)} جنيه</span>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <p className="text-sm text-slate-500 italic">{t('booking.service.noServicesAdded')}</p>
                            )}
                        </div>

                        {/* Note Input */}
                        <div>
                            <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">{t('booking.confirmation.notesTitle')}</label>
                            <textarea
                                value={bookingData.notes || ''}
                                onChange={(e) => onUpdate({ notes: e.target.value })}
                                placeholder={t('booking.confirmation.notesPlaceholder')}
                                className="w-full p-2 border border-slate-200 rounded-md text-sm bg-slate-50"
                                rows={2}
                            />
                        </div>

                        {/* Action Buttons */}
                        <div className="pt-2">
                            <Button
                                onClick={handleNextClick}
                                className="w-full bg-blue-600 py-6 text-lg"
                            >
                                {t('booking.confirmation.continueToConfirmation')}
                            </Button>
                            <Button
                                variant="ghost"
                                onClick={onCancel}
                                className="w-full mt-2 text-slate-500"
                            >
                                {t('booking.confirmation.cancelRegistration')}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Doctor Selection Modal */}
            {isDoctorModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b bg-slate-50">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{t('booking.doctor.selectSpecialist')}</h2>
                                <p className="text-sm text-slate-500 mt-1">{bookingData.clinicName}</p>
                            </div>
                            <button
                                onClick={() => setIsDoctorModalOpen(false)}
                                className="p-2 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto flex-1">
                            {doctors.length > 0 ? (
                                <div className="grid grid-cols-1 gap-3">
                                    {doctors.map(d => (
                                        <div
                                            key={d.id}
                                            onClick={() => {
                                                onUpdate({
                                                    doctorId: d.id,
                                                    doctorName: d.name,
                                                    startTime: undefined
                                                });
                                                setIsDoctorModalOpen(false);
                                                setIsServiceModalOpen(true);
                                            }}
                                            className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${bookingData.doctorId === d.id
                                                ? 'border-blue-500 bg-blue-50'
                                                : 'border-slate-100 hover:border-blue-200 hover:bg-slate-50'
                                                }`}
                                        >
                                            <div className={`p-3 rounded-full ${bookingData.doctorId === d.id ? 'bg-blue-100 text-blue-600' : 'bg-slate-100 text-slate-500'}`}>
                                                <User className="h-6 w-6" />
                                            </div>
                                            <div className="flex-1">
                                                <p className={`font-bold ${bookingData.doctorId === d.id ? 'text-blue-900' : 'text-slate-900'}`}>{d.name}</p>
                                                <p className="text-sm text-slate-500">{bookingData.clinicName} Specialist</p>
                                            </div>
                                            {bookingData.doctorId === d.id && (
                                                <Check className="h-5 w-5 text-blue-600" />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center py-12">
                                    <div className="bg-slate-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <User className="h-8 w-8 text-slate-400" />
                                    </div>
                                    <p className="text-slate-600 font-medium">No doctors available for this clinic</p>
                                    <p className="text-sm text-slate-400 mt-1">Please try another department</p>
                                </div>
                            )}
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-slate-50 flex justify-end">
                            <Button
                                variant="outline"
                                onClick={() => setIsDoctorModalOpen(false)}
                                className="px-6"
                            >
                                {t('common.close')}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Service & Supply Selection Modal */}
            {isServiceModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[85vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
                        {/* Modal Header */}
                        <div className="flex items-center justify-between p-6 border-b bg-slate-50">
                            <div>
                                <h2 className="text-xl font-bold text-slate-900">{t('booking.service.servicesAndSupplies')}</h2>
                                <p className="text-sm text-slate-500 mt-1">{bookingData.clinicName} • {bookingData.doctorName}</p>
                            </div>
                            <button
                                onClick={() => setIsServiceModalOpen(false)}
                                className="p-2 rounded-full hover:bg-slate-200 text-slate-400 hover:text-slate-600 transition-colors"
                            >
                                <X className="h-6 w-6" />
                            </button>
                        </div>

                        {/* Modal Body */}
                        <div className="p-6 overflow-y-auto flex-1">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {/* Services Column */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                                        {t('booking.service.medicalServices')}
                                    </h3>
                                    <div className="mb-4 relative">
                                        <input
                                            type="text"
                                            placeholder={t('booking.service.searchServices')}
                                            value={serviceSearchTerm}
                                            onChange={(e) => setServiceSearchTerm(e.target.value)}
                                            className="w-full p-2.5 pl-10 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 transition-all"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                        </div>
                                    </div>
                                    <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                                        {filteredServices.length > 0 ? filteredServices.map(service => {
                                            const isSelected = (bookingData.serviceIds || []).includes(service.id);
                                            return (
                                                <div
                                                    key={service.id}
                                                    onClick={() => handleServiceToggle(service)}
                                                    className={`cursor-pointer p-3.5 rounded-xl border-2 flex justify-between items-center transition-all ${isSelected
                                                        ? 'border-blue-500 bg-blue-50 shadow-sm'
                                                        : 'border-slate-100 hover:border-blue-200 bg-white hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <div>
                                                        <span className={`font-bold text-sm ${isSelected ? 'text-blue-900' : 'text-slate-800'}`}>{service.name}</span>
                                                        <p className="text-xs text-slate-500 mt-0.5">{Number(service.price).toFixed(2)} جنيه</p>
                                                    </div>
                                                    {isSelected && (
                                                        <div className="bg-blue-600 rounded-full p-1">
                                                            <Check className="h-3 w-3 text-white" />
                                                        </div>
                                                    )}
                                                </div>
                                            )
                                        }) : <p className="text-sm text-slate-500 italic py-4 text-center">No matching services</p>}
                                    </div>
                                </div>

                                {/* Supplies Column */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-600 mb-3 flex items-center gap-2">
                                        <div className="w-2 h-2 rounded-full bg-teal-500"></div>
                                        {t('booking.service.supplies')}
                                    </h3>
                                    <div className="mb-4 relative">
                                        <input
                                            type="text"
                                            placeholder={t('booking.service.searchSupplies')}
                                            value={supplySearchTerm}
                                            onChange={(e) => setSupplySearchTerm(e.target.value)}
                                            className="w-full p-2.5 pl-10 text-sm border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-teal-500 transition-all"
                                        />
                                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
                                        </div>
                                    </div>
                                    <div className="space-y-2 max-h-[40vh] overflow-y-auto pr-2 custom-scrollbar">
                                        {filteredSupplies.length > 0 ? filteredSupplies.map(service => {
                                            const isSelected = (bookingData.serviceIds || []).includes(service.id);
                                            const qty = (bookingData.serviceQuantities || {})[service.id] || 1;
                                            return (
                                                <div
                                                    key={service.id}
                                                    className={`p-3.5 rounded-xl border-2 transition-all ${isSelected
                                                        ? 'border-teal-500 bg-teal-50 shadow-sm'
                                                        : 'border-slate-100 hover:border-teal-200 bg-white hover:bg-slate-50'
                                                        }`}
                                                >
                                                    <div className="flex justify-between items-center">
                                                        <div
                                                            className="flex-1 cursor-pointer"
                                                            onClick={() => handleServiceToggle(service)}
                                                        >
                                                            <span className={`font-bold text-sm ${isSelected ? 'text-teal-900' : 'text-slate-800'}`}>{service.name}</span>
                                                            <p className="text-xs text-slate-500 mt-0.5">{Number(service.price).toFixed(2)} جنيه / unit</p>
                                                        </div>
                                                        {isSelected ? (
                                                            <div className="flex items-center gap-2">
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => { e.stopPropagation(); handleSupplyQuantityChange(service.id, -1); }}
                                                                    className="w-7 h-7 rounded-lg border-2 border-teal-300 bg-white text-teal-700 font-bold flex items-center justify-center hover:bg-teal-50 transition-colors text-sm"
                                                                >
                                                                    −
                                                                </button>
                                                                <span className="w-8 text-center font-black text-teal-900">{qty}</span>
                                                                <button
                                                                    type="button"
                                                                    onClick={(e) => { e.stopPropagation(); handleSupplyQuantityChange(service.id, 1); }}
                                                                    className="w-7 h-7 rounded-lg border-2 border-teal-300 bg-white text-teal-700 font-bold flex items-center justify-center hover:bg-teal-50 transition-colors text-sm"
                                                                >
                                                                    +
                                                                </button>
                                                                <span className="text-xs font-bold text-teal-700 ml-1">{(Number(service.price) * qty).toFixed(2)} جنيه</span>
                                                            </div>
                                                        ) : (
                                                            <div
                                                                className="cursor-pointer p-1"
                                                                onClick={() => handleServiceToggle(service)}
                                                            >
                                                                <div className="w-5 h-5 rounded-full border-2 border-slate-300"></div>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            )
                                        }) : <p className="text-sm text-slate-500 italic py-4 text-center">No matching supplies</p>}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Modal Footer */}
                        <div className="p-4 border-t bg-slate-50 flex items-center justify-between">
                            <div className="pl-2">
                                <p className="text-xs text-slate-500 uppercase font-bold tracking-wider">{t('booking.confirmation.estTotal')}</p>
                                <p className="text-xl font-black text-slate-900">{finalTotal.toFixed(2)} جنيه</p>
                            </div>
                            <Button
                                onClick={() => setIsServiceModalOpen(false)}
                                className="px-10 bg-blue-600 hover:bg-blue-700 py-6 rounded-xl shadow-lg border-b-4 border-blue-800 active:border-b-0 transition-all font-bold"
                            >
                                {t('common.done', { defaultValue: 'Confirm Selection' })}
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
