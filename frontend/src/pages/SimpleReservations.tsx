import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { User, Calendar, Phone, Stethoscope, DollarSign, Plus, Trash2, Clock, AlertCircle } from 'lucide-react';
import api from '@/lib/api';
import ErrorHandler from '@/lib/errorHandler';
import { bookingService } from '@/services/bookingService';

interface SimpleReservation {
    patientName: string;
    patientPhone: string;
    patientMRN?: string;
    clinicId?: number;
    doctorId?: number;
    appointmentDate: string;
    appointmentTime: string;
    notes?: string;
    amount?: number;
}

export default function SimpleReservations() {
    const { t } = useTranslation();
    const [reservations, setReservations] = useState<SimpleReservation[]>([
        {
            patientName: '',
            patientPhone: '',
            patientMRN: '',
            clinicId: undefined,
            doctorId: undefined,
            appointmentDate: '',
            appointmentTime: '',
            notes: '',
            amount: 0
        }
    ]);
    const [clinics, setClinics] = useState<{ id: number; name: string }[]>([]);
    const [doctors, setDoctors] = useState<{ id: number; name: string }[]>([]);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Load clinics and doctors on mount
    useEffect(() => {
        const loadData = async () => {
            try {
                const [clinicsData, doctorsData] = await Promise.all([
                    bookingService.getClinics(),
                    api.get('/doctors').then(res => res.data)
                ]);
                setClinics(clinicsData);
                setDoctors(doctorsData);
            } catch (error) {
                console.error('Failed to load data:', error);
                // Fallback to mock data if API fails
                setClinics([
                    { id: 1, name: 'General Clinic' },
                    { id: 2, name: 'Pediatric Clinic' },
                    { id: 3, name: 'Cardiology Clinic' }
                ]);
                setDoctors([
                    { id: 1, name: 'Dr. Ahmed Mohamed' },
                    { id: 2, name: 'Dr. Fatma Ali' },
                    { id: 3, name: 'Dr. Omar Hassan' }
                ]);
            }
        };
        loadData();
    }, []);

    const addNewReservation = () => {
        setReservations([...reservations, {
            patientName: '',
            patientPhone: '',
            patientMRN: '',
            clinicId: undefined,
            doctorId: undefined,
            appointmentDate: '',
            appointmentTime: '',
            notes: '',
            amount: 0
        }]);
    };

    const removeReservation = (index: number) => {
        if (reservations.length > 1) {
            setReservations(reservations.filter((_, i) => i !== index));
        }
    };

    const updateReservation = (index: number, field: keyof SimpleReservation, value: any) => {
        const updated = [...reservations];
        updated[index] = { ...updated[index], [field]: value };
        setReservations(updated);
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            
            // Validate all reservations
            const validReservations = reservations.filter(r => 
                r.patientName.trim() && 
                r.patientPhone.trim() && 
                r.clinicId && 
                r.doctorId && 
                r.appointmentDate && 
                r.appointmentTime
            );

            if (validReservations.length === 0) {
                ErrorHandler.showWarning('Please fill in at least one complete reservation');
                return;
            }

            // Submit each reservation using booking service
            const promises = validReservations.map(reservation => {
                return bookingService.createBooking({
                    patientFirstName: reservation.patientName.split(' ')[0] || '',
                    patientLastName: reservation.patientName.split(' ').slice(1).join(' ') || reservation.patientName,
                    patientPhone: reservation.patientPhone,
                    clinicId: reservation.clinicId!,
                    doctorId: reservation.doctorId!,
                    startTime: `${reservation.appointmentDate}T${reservation.appointmentTime}:00`,
                    notes: reservation.notes,
                    paidAmount: reservation.amount || 0
                });
            });

            await Promise.all(promises);
            
            setSuccess(true);
            // Reset form
            setReservations([{
                patientName: '',
                patientPhone: '',
                patientMRN: '',
                clinicId: undefined,
                doctorId: undefined,
                appointmentDate: '',
                appointmentTime: '',
                notes: '',
                amount: 0
            }]);
            
            ErrorHandler.showSuccess(`Successfully created ${validReservations.length} reservation(s)`);
            
        } catch (error) {
            ErrorHandler.handleBookingError(error);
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
                    {t('simpleReservations.title', 'New Reservations')}
                </h1>
                <p className="text-slate-600">
                    {t('simpleReservations.subtitle', 'Add patient reservations quickly and easily')}
                </p>
            </div>

            {/* Success Message */}
            {success && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                    <div className="text-green-800 font-medium">✅ Reservations created successfully!</div>
                </div>
            )}

            {/* Reservation Forms */}
            <div className="space-y-6">
                {reservations.map((reservation, index) => (
                    <div key={index} className="bg-white rounded-lg border border-slate-200 p-6 shadow-sm">
                        {/* Reservation Header */}
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold text-slate-800">
                                {t('simpleReservations.reservation', 'Reservation')} {index + 1}
                            </h3>
                            {reservations.length > 1 && (
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => removeReservation(index)}
                                    className="text-red-500 hover:text-red-700"
                                >
                                    <Trash2 className="h-4 w-4" />
                                </Button>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {/* Patient Name */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <User className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.patientName', 'Patient Name')}
                                </label>
                                <input
                                    type="text"
                                    value={reservation.patientName}
                                    onChange={(e) => updateReservation(index, 'patientName', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={t('simpleReservations.enterPatientName', 'Enter patient name')}
                                />
                            </div>

                            {/* Patient Phone */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Phone className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.patientPhone', 'Phone Number')}
                                </label>
                                <input
                                    type="tel"
                                    value={reservation.patientPhone}
                                    onChange={(e) => updateReservation(index, 'patientPhone', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={t('simpleReservations.enterPhone', 'Enter phone number')}
                                />
                            </div>

                            {/* Patient MRN (Optional) */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    {t('simpleReservations.mrn', 'Medical Record Number (Optional)')}
                                </label>
                                <input
                                    type="text"
                                    value={reservation.patientMRN || ''}
                                    onChange={(e) => updateReservation(index, 'patientMRN', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder={t('simpleReservations.enterMRN', 'Enter MRN if available')}
                                />
                            </div>

                            {/* Clinic Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Stethoscope className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.clinic', 'Clinic')}
                                </label>
                                <select
                                    value={reservation.clinicId || ''}
                                    onChange={(e) => updateReservation(index, 'clinicId', Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">{t('simpleReservations.selectClinic', 'Select clinic')}</option>
                                    {clinics.map(clinic => (
                                        <option key={clinic.id} value={clinic.id}>
                                            {clinic.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Doctor Selection */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <User className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.doctor', 'Doctor')}
                                </label>
                                <select
                                    value={reservation.doctorId || ''}
                                    onChange={(e) => updateReservation(index, 'doctorId', Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                >
                                    <option value="">{t('simpleReservations.selectDoctor', 'Select doctor')}</option>
                                    {doctors.map(doctor => (
                                        <option key={doctor.id} value={doctor.id}>
                                            {doctor.name}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            {/* Amount (Optional) */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <DollarSign className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.amount', 'Amount (Optional)')}
                                </label>
                                <input
                                    type="number"
                                    value={reservation.amount || ''}
                                    onChange={(e) => updateReservation(index, 'amount', Number(e.target.value))}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    placeholder="0"
                                    min="0"
                                />
                            </div>

                            {/* Date */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Calendar className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.date', 'Date')}
                                </label>
                                <input
                                    type="date"
                                    value={reservation.appointmentDate}
                                    onChange={(e) => updateReservation(index, 'appointmentDate', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* Time */}
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    <Calendar className="inline h-4 w-4 mr-1" />
                                    {t('simpleReservations.time', 'Time')}
                                </label>
                                <input
                                    type="time"
                                    value={reservation.appointmentTime}
                                    onChange={(e) => updateReservation(index, 'appointmentTime', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                />
                            </div>

                            {/* Notes (Full Width) */}
                            <div className="md:col-span-2">
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    {t('simpleReservations.notes', 'Notes (Optional)')}
                                </label>
                                <textarea
                                    value={reservation.notes || ''}
                                    onChange={(e) => updateReservation(index, 'notes', e.target.value)}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    rows={2}
                                    placeholder={t('simpleReservations.enterNotes', 'Add any special notes')}
                                />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                    variant="outline"
                    onClick={addNewReservation}
                    className="w-full sm:w-auto"
                >
                    <Plus className="h-4 w-4 mr-2" />
                    {t('simpleReservations.addAnother', 'Add Another Reservation')}
                </Button>
                
                <Button
                    onClick={handleSubmit}
                    disabled={loading}
                    className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700"
                >
                    {loading ? t('common.saving', 'Saving...') : t('simpleReservations.createReservations', 'Create Reservations')}
                </Button>
            </div>

            {/* Instructions */}
            <div className="bg-blue-50 rounded-lg p-4 text-sm text-blue-800">
                <h4 className="font-semibold mb-2">{t('simpleReservations.howToUse', 'How to use:')}</h4>
                <ul className="list-disc list-inside space-y-1">
                    <li>{t('simpleReservations.step1', 'Fill in patient information (name and phone are required)')}</li>
                    <li>{t('simpleReservations.step2', 'Select clinic and doctor for the appointment')}</li>
                    <li>{t('simpleReservations.step3', 'Choose date and time for the appointment')}</li>
                    <li>{t('simpleReservations.step4', 'Add amount if payment is being collected')}</li>
                    <li>{t('simpleReservations.step5', 'Click "Create Reservations" to save all entries')}</li>
                </ul>
            </div>
        </div>
    );
}
