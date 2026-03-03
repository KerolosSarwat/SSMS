import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { User, Calendar, Phone, Mail, Building } from 'lucide-react';
import { getExternalParties, type ExternalParty } from '../../services/externalParty.service';

interface PatientFormProps {
    initialData?: {
        firstName?: string;
        lastName?: string;
        dateOfBirth?: string;
        phone?: string;
        email?: string;
        externalPartyId?: number;
    };
    onSubmit: (data: {
        firstName: string;
        lastName: string;
        dateOfBirth: string;
        phone?: string;
        email?: string;
        externalPartyId?: number;
    }) => void;
    onBack: () => void;
}

export default function PatientForm({ initialData, onSubmit, onBack }: PatientFormProps) {
    const [formData, setFormData] = useState({
        firstName: initialData?.firstName || '',
        lastName: initialData?.lastName || '',
        dateOfBirth: initialData?.dateOfBirth || '',
        phone: initialData?.phone || '',
        email: initialData?.email || '',
        externalPartyId: initialData?.externalPartyId ? String(initialData.externalPartyId) : '',
    });

    const [externalParties, setExternalParties] = useState<ExternalParty[]>([]);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const { t } = useTranslation();

    useEffect(() => {
        getExternalParties().then(setExternalParties).catch(console.error);
    }, []);

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!formData.firstName.trim()) {
            newErrors.firstName = t('booking.patient.errors.firstName');
        }
        if (!formData.lastName.trim()) {
            newErrors.lastName = t('booking.patient.errors.lastName');
        }


        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (validate()) {
            onSubmit({
                ...formData,
                externalPartyId: formData.externalPartyId ? Number(formData.externalPartyId) : undefined
            });
        }
    };

    return (
        <div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">{t('booking.patient.title')}</h2>

            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* First Name */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            {t('booking.patient.firstName')} <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="text"
                                value={formData.firstName}
                                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${errors.firstName ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                placeholder={t('booking.patient.firstName')}
                            />
                        </div>
                        {errors.firstName && (
                            <p className="mt-1 text-sm text-red-600">{errors.firstName}</p>
                        )}
                    </div>

                    {/* Last Name */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            {t('booking.patient.lastName')} <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="text"
                                value={formData.lastName}
                                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                                className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${errors.lastName ? 'border-red-500' : 'border-slate-300'
                                    }`}
                                placeholder={t('booking.patient.lastName')}
                            />
                        </div>
                        {errors.lastName && (
                            <p className="mt-1 text-sm text-red-600">{errors.lastName}</p>
                        )}
                    </div>
                </div>

                {/* Date of Birth */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('booking.patient.dob')}
                    </label>
                    <div className="relative">
                        <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <input
                            type="date"
                            value={formData.dateOfBirth}
                            onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                            className={`w-full pl-10 pr-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none ${errors.dateOfBirth ? 'border-red-500' : 'border-slate-300'
                                }`}
                        />
                    </div>
                    {errors.dateOfBirth && (
                        <p className="mt-1 text-sm text-red-600">{errors.dateOfBirth}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Phone */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            {t('booking.patient.phone')}
                        </label>
                        <div className="relative">
                            <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="tel"
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                placeholder={t('booking.patient.phone')}
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">
                            {t('booking.patient.email')}
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                            <input
                                type="email"
                                value={formData.email}
                                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                                placeholder={t('booking.patient.email')}
                            />
                        </div>
                    </div>
                </div>

                {/* External Party */}
                <div>
                    <label className="block text-sm font-medium text-slate-700 mb-2">
                        {t('booking.patient.externalParty')}
                    </label>
                    <div className="relative">
                        <Building className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
                        <select
                            value={formData.externalPartyId}
                            onChange={(e) => setFormData({ ...formData, externalPartyId: e.target.value })}
                            className="w-full pl-10 pr-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none bg-white"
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

                {/* Buttons */}
                <div className="flex justify-between pt-4">
                    <Button type="button" variant="outline" onClick={onBack}>
                        {t('booking.buttons.back')}
                    </Button>
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                        {t('booking.buttons.next')}
                    </Button>
                </div>
            </form>
        </div>
    );
}
