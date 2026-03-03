import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Calendar as CalendarIcon } from 'lucide-react';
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

    // Local UI states
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [showOptional, setShowOptional] = useState(false);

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

        let newIds: number[];
        let newServices: ServiceItem[];

        if (currentServiceIds.includes(service.id)) {
            newIds = currentServiceIds.filter(id => id !== service.id);
            newServices = currentServices.filter(s => s.id !== service.id);
        } else {
            newIds = [...currentServiceIds, service.id];
            newServices = [...currentServices, service];
        }

        onUpdate({ serviceIds: newIds, services: newServices });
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

    const totalPrice = (bookingData.services || []).reduce((sum, s) => sum + Number(s.price), 0);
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
                                className={`w-full p-2 border rounded-lg ${errors.firstName ? 'border-red-500' : 'border-slate-300'}`}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-1">{t('booking.patient.lastName')} *</label>
                            <input
                                type="text"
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
                    <h2 className="text-xl font-bold text-slate-900 mb-4 inline-flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-blue-100 text-blue-700 text-sm">2</span>
                        {t('booking.steps.clinic')} &amp; {t('booking.steps.doctor')}
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">{t('booking.clinic.chooseClinic')}</label>
                            <select
                                value={bookingData.clinicId || ''}
                                onChange={(e) => {
                                    const cId = Number(e.target.value);
                                    const cName = clinics.find(c => c.id === cId)?.name;
                                    onUpdate({
                                        clinicId: cId,
                                        clinicName: cName,
                                        // Reset dependents
                                        doctorId: undefined, doctorName: undefined,
                                        serviceIds: [], services: [],
                                        startTime: undefined
                                    });
                                }}
                                className={`w-full p-3 border rounded-lg bg-slate-50 ${errors.clinicId ? 'border-red-500' : 'border-slate-300'}`}
                            >
                                <option value="">{t('booking.clinic.selectDepartment')}</option>
                                {clinics.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-slate-700 mb-2">{t('booking.doctor.chooseSpecialist')}</label>
                            <select
                                value={bookingData.doctorId || ''}
                                onChange={(e) => {
                                    const dId = Number(e.target.value);
                                    const dName = doctors.find(d => d.id === dId)?.name;
                                    onUpdate({ doctorId: dId, doctorName: dName, startTime: undefined });
                                }}
                                disabled={!bookingData.clinicId || doctors.length === 0}
                                className={`w-full p-3 border rounded-lg bg-slate-50 disabled:opacity-50 ${errors.doctorId ? 'border-red-500' : 'border-slate-300'}`}
                            >
                                <option value="">{t('booking.doctor.selectSpecialist')}</option>
                                {doctors.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
                            </select>
                        </div>
                    </div>

                    {services.length > 0 && (
                        <div className="mt-6">
                            <label className="block text-sm font-medium text-slate-700 mb-3">{t('booking.service.servicesAndSupplies')}</label>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Services Column */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-600 mb-2">{t('booking.service.medicalServices')}</h3>
                                    <div className="mb-3">
                                        <input
                                            type="text"
                                            placeholder={t('booking.service.searchServices')}
                                            value={serviceSearchTerm}
                                            onChange={(e) => setServiceSearchTerm(e.target.value)}
                                            className="w-full p-2 text-sm border border-slate-300 rounded-md bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                        {filteredServices.length > 0 ? filteredServices.map(service => {
                                            const isSelected = (bookingData.serviceIds || []).includes(service.id);
                                            return (
                                                <div
                                                    key={service.id}
                                                    onClick={() => handleServiceToggle(service)}
                                                    className={`cursor-pointer p-3 rounded-lg border flex justify-between items-center transition-colors ${isSelected ? 'border-blue-500 bg-blue-50' : 'border-slate-200 hover:border-blue-300 bg-white'}`}
                                                >
                                                    <span className="font-medium text-slate-800 text-sm">{service.name}</span>
                                                    {isSelected && <Check className="h-4 w-4 text-blue-600" />}
                                                </div>
                                            )
                                        }) : <p className="text-sm text-slate-500 italic py-2">No matching services</p>}
                                    </div>
                                </div>

                                {/* Supplies Column */}
                                <div>
                                    <h3 className="text-sm font-bold text-slate-600 mb-2">{t('booking.service.supplies')}</h3>
                                    <div className="mb-3">
                                        <input
                                            type="text"
                                            placeholder={t('booking.service.searchSupplies')}
                                            value={supplySearchTerm}
                                            onChange={(e) => setSupplySearchTerm(e.target.value)}
                                            className="w-full p-2 text-sm border border-slate-300 rounded-md bg-slate-50 focus:bg-white focus:ring-1 focus:ring-blue-500"
                                        />
                                    </div>
                                    <div className="space-y-2 max-h-60 overflow-y-auto pr-2 custom-scrollbar">
                                        {filteredSupplies.length > 0 ? filteredSupplies.map(service => {
                                            const isSelected = (bookingData.serviceIds || []).includes(service.id);
                                            return (
                                                <div
                                                    key={service.id}
                                                    onClick={() => handleServiceToggle(service)}
                                                    className={`cursor-pointer p-3 rounded-lg border flex justify-between items-center transition-colors ${isSelected ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-teal-300 bg-white'}`}
                                                >
                                                    <span className="font-medium text-slate-800 text-sm">{service.name}</span>
                                                    {isSelected && <Check className="h-4 w-4 text-teal-600" />}
                                                </div>
                                            )
                                        }) : <p className="text-sm text-slate-500 italic py-2">No matching supplies</p>}
                                    </div>
                                </div>
                            </div>

                            {errors.serviceIds && <p className="text-red-500 text-sm mt-3">{errors.serviceIds}</p>}
                        </div>
                    )}
                </div>

                {/* Section 3: Time Selection removed — appointments are always booked for today */}

            </div>

            {/* Right Column: Summary Panel */}
            <div className="lg:w-80 shrink-0">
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
                                    {bookingData.services.map(s => (
                                        <div key={s.id} className="flex justify-between text-sm">
                                            <span className="text-slate-700">{s.name}</span>
                                            <span className="font-medium text-slate-900">${Number(s.price).toFixed(2)}</span>
                                        </div>
                                    ))}
                                    <div className="pt-3 mt-3 border-t border-slate-100">
                                        {discountRate > 0 && (
                                            <div className="flex justify-between text-sm text-green-600 mb-1">
                                                <span>{t('booking.confirmation.discount')} ({discountRate}%)</span>
                                                <span>-${(totalPrice * (discountRate / 100)).toFixed(2)}</span>
                                            </div>
                                        )}
                                        <div className="flex justify-between font-bold text-lg text-blue-900">
                                            <span>{t('booking.confirmation.estTotal')}</span>
                                            <span>${finalTotal.toFixed(2)}</span>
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
        </div>
    );
}
