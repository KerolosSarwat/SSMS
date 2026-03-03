import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { bookingService } from '@/services/bookingService';
import { Stethoscope, Heart, Baby, Activity, Bone, Sparkles } from 'lucide-react';

interface Clinic {
    id: number;
    name: string;
    maxBookingsPerDay: number;
}

interface ClinicSelectionProps {
    selectedClinicId?: number;
    onSelect: (clinic: Clinic) => void;
}

const clinicIcons: Record<string, any> = {
    'General Medicine': Stethoscope,
    'Emergency': Activity,
    'Pediatrics (Babies)': Baby,
    'Cardiology': Heart,
    'Orthopedics': Bone,
    'Dermatology': Sparkles,
};

export default function ClinicSelection({ selectedClinicId, onSelect }: ClinicSelectionProps) {
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { t } = useTranslation();

    useEffect(() => {
        loadClinics();
    }, []);

    const loadClinics = async () => {
        try {
            setLoading(true);
            const data = await bookingService.getClinics();
            setClinics(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load clinics');
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <div className="text-center py-8">Loading clinics...</div>;
    }

    if (error) {
        return <div className="text-center py-8 text-red-600">{error}</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{t('booking.clinic.selectTitle')}</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {clinics.map((clinic) => {
                    const Icon = clinicIcons[clinic.name] || Stethoscope;
                    const isSelected = selectedClinicId === clinic.id;

                    return (
                        <button
                            key={clinic.id}
                            onClick={() => onSelect(clinic)}
                            className={`p-6 rounded-lg border-2 transition-all text-left hover:shadow-lg ${isSelected
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-slate-200 hover:border-blue-300'
                                }`}
                        >
                            <div className="flex items-start gap-4">
                                <div
                                    className={`p-3 rounded-lg ${isSelected ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600'
                                        }`}
                                >
                                    <Icon className="h-6 w-6" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-semibold text-lg text-slate-900 mb-1">{clinic.name}</h3>
                                    <p className="text-sm text-slate-600">
                                        {t('booking.clinic.availableSlots', { count: clinic.maxBookingsPerDay })}
                                    </p>
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
