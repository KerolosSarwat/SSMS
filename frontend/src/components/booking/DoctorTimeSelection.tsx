import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { bookingService } from '@/services/bookingService';

interface Doctor {
    id: number;
    name: string;
}

interface DoctorTimeSelectionProps {
    clinicId: number;
    selectedDoctorId?: number;
    onSelect: (data: {
        doctorId: number;
        doctorName: string;
    }) => void;
    onBack: () => void;
}

export default function DoctorTimeSelection({
    clinicId,
    selectedDoctorId,
    onSelect,
    onBack,
}: DoctorTimeSelectionProps) {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<number | undefined>(selectedDoctorId);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { t } = useTranslation();

    useEffect(() => {
        loadDoctors();
    }, [clinicId]);

    const loadDoctors = async () => {
        try {
            setLoading(true);
            const data = await bookingService.getDoctorsByClinic(clinicId);
            setDoctors(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load doctors');
        } finally {
            setLoading(false);
        }
    };

    const handleNext = () => {
        if (selectedDoctor) {
            const doctor = doctors.find((d) => d.id === selectedDoctor);
            if (doctor) {
                onSelect({
                    doctorId: selectedDoctor,
                    doctorName: doctor.name,
                });
            }
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading doctors...</div>;
    }

    if (error) {
        return <div className="text-center py-8 text-red-600">{error}</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{t('booking.doctor.selectTitle')}</h2>

            {/* Doctor Selection */}
            <div className="mb-8">
                <label className="block text-sm font-medium text-slate-700 mb-3">
                    {t('booking.doctor.selectDoctor')}
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {doctors.map((doctor) => {
                        const isSelected = selectedDoctor === doctor.id;
                        return (
                            <button
                                key={doctor.id}
                                onClick={() => setSelectedDoctor(doctor.id)}
                                className={`p-4 rounded-lg border-2 transition-all text-left ${isSelected
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-slate-200 hover:border-blue-300'
                                    }`}
                            >
                                <div className="font-semibold text-slate-900">{doctor.name}</div>
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={onBack}>
                    {t('booking.buttons.back')}
                </Button>
                <Button
                    type="button"
                    onClick={handleNext}
                    disabled={!selectedDoctor}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                    {t('booking.buttons.next')}
                </Button>
            </div>
        </div>
    );
}
