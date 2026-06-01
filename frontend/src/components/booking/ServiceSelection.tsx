import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { bookingService } from '@/services/bookingService';
import { Clock, DollarSign, CheckSquare, Square } from 'lucide-react';

interface Service {
    id: number;
    name: string;
    durationMins: number;
    price: number;
}

interface ServiceSelectionProps {
    clinicId: number;
    selectedServiceIds?: number[];
    onSelect: (services: Service[]) => void;
    onBack: () => void;
}

export default function ServiceSelection({
    clinicId,
    selectedServiceIds = [],
    onSelect,
    onBack,
}: ServiceSelectionProps) {
    const [services, setServices] = useState<Service[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [selected, setSelected] = useState<number[]>(selectedServiceIds);
    const { t } = useTranslation();

    useEffect(() => {
        loadServices();
    }, [clinicId]);

    const loadServices = async () => {
        try {
            setLoading(true);
            const data = await bookingService.getServicesByClinic(clinicId);
            setServices(data);
        } catch (err: any) {
            setError(err.message || 'Failed to load services');
        } finally {
            setLoading(false);
        }
    };

    const toggleService = (serviceId: number) => {
        setSelected((prev) =>
            prev.includes(serviceId)
                ? prev.filter((id) => id !== serviceId)
                : [...prev, serviceId]
        );
    };

    const handleNext = () => {
        if (selected.length > 0) {
            const selectedServices = services.filter((s) => selected.includes(s.id));
            onSelect(selectedServices);
        }
    };

    const totalPrice = services
        .filter((s) => selected.includes(s.id))
        .reduce((sum, s) => sum + Number(s.price), 0);

    const totalDuration = services
        .filter((s) => selected.includes(s.id))
        .reduce((sum, s) => sum + s.durationMins, 0);

    if (loading) {
        return <div className="text-center py-8">Loading services...</div>;
    }

    if (error) {
        return <div className="text-center py-8 text-red-600">{error}</div>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">{t('booking.service.selectTitle')}</h2>
            <p className="text-slate-500 text-sm mb-6">{t('booking.service.multiSelectHint', { defaultValue: 'You can select multiple services' })}</p>

            <div className="space-y-3 mb-6">
                {services.map((service) => {
                    const isSelected = selected.includes(service.id);

                    return (
                        <button
                            key={service.id}
                            onClick={() => toggleService(service.id)}
                            className={`w-full p-4 rounded-lg border-2 transition-all text-left hover:shadow-md ${isSelected
                                ? 'border-blue-600 bg-blue-50'
                                : 'border-slate-200 hover:border-blue-300'
                                }`}
                        >
                            <div className="flex items-center justify-between">
                                <div className="flex-1">
                                    <h3 className="font-semibold text-lg text-slate-900 mb-2">
                                        {service.name}
                                    </h3>
                                    <div className="flex items-center gap-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-4 w-4" />
                                            <span>{t('booking.service.duration', { duration: service.durationMins })}</span>
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <DollarSign className="h-4 w-4" />
                                            <span>{Number(service.price).toFixed(2)} جنيه</span>
                                        </div>
                                    </div>
                                </div>
                                <div className="text-blue-600">
                                    {isSelected ? (
                                        <CheckSquare className="h-6 w-6" />
                                    ) : (
                                        <Square className="h-6 w-6 text-slate-300" />
                                    )}
                                </div>
                            </div>
                        </button>
                    );
                })}
            </div>

            {/* Total Summary */}
            {selected.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-sm text-blue-700 font-medium">
                                {t('booking.service.selectedCount', { count: selected.length, defaultValue: `${selected.length} service(s) selected` })}
                            </p>
                            <p className="text-xs text-blue-500 mt-1">
                                {t('booking.service.totalDuration', { duration: totalDuration, defaultValue: `Total duration: ${totalDuration} min` })}
                            </p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm text-blue-600">{t('booking.service.total', { defaultValue: 'Total' })}</p>
                            <p className="text-xl font-bold text-blue-900">{totalPrice.toFixed(2)} جنيه</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Buttons */}
            <div className="flex justify-between pt-4">
                <Button type="button" variant="outline" onClick={onBack}>
                    {t('booking.buttons.back')}
                </Button>
                <Button
                    type="button"
                    onClick={handleNext}
                    disabled={selected.length === 0}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50"
                >
                    {t('booking.buttons.next')}
                </Button>
            </div>
        </div>
    );
}
