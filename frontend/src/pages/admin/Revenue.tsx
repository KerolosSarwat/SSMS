import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import adminService from '@/services/adminService';
import type { Doctor, Service } from '@/services/adminService';
import { Save, Loader2, ChevronDown } from 'lucide-react';

export default function Revenue() {
    const { t } = useTranslation();
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [selectedDoctor, setSelectedDoctor] = useState<number>(0);
    const [selectedDoctorObj, setSelectedDoctorObj] = useState<Doctor | null>(null);

    // Searchable dropdown state
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);

    // Editing state
    const [editData, setEditData] = useState<{
        [serviceId: number]: { type: 'FIXED' | 'PERCENTAGE', amount: string }
    }>({});

    useEffect(() => {
        loadInitialData();
    }, []);

    useEffect(() => {
        loadInitialData();

        // Close dropdown when clicking outside
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.searchable-dropdown')) {
                setIsDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (selectedDoctor) {
            loadDoctorSettings(selectedDoctor);
        }
    }, [selectedDoctor]);

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            searchDoctors(searchQuery);
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const loadInitialData = async () => {
        try {
            // No need to fetch all doctors initially anymore, we'll fetch the first 20 or let search handle it
            const [doctorsData, servicesData] = await Promise.all([
                adminService.getAllDoctors({ limit: 20 }),
                adminService.getAllServices(),
            ]);
            setDoctors(Array.isArray(doctorsData) ? doctorsData : (doctorsData.doctors || []));
            setServices(Array.isArray(servicesData) ? servicesData : (servicesData.services || []));
        } catch (error) {
            console.error('Failed to load initial data:', error);
        }
    };

    const searchDoctors = async (query: string) => {
        try {
            setIsSearching(true);
            const data = await adminService.getAllDoctors({ search: query, limit: 20 });
            setDoctors(Array.isArray(data) ? data : (data.doctors || []));
        } catch (error) {
            console.error('Failed to search doctors:', error);
        } finally {
            setIsSearching(false);
        }
    };

    const loadDoctorSettings = async (doctorId: number) => {
        try {
            const settingsData = await adminService.getRevenueSettings(doctorId);

            // Initialize edit data
            const newEditData: typeof editData = {};
            services.forEach(service => {
                const setting = settingsData.find(s => s.serviceId === service.id);
                if (setting) {
                    newEditData[service.id] = {
                        type: setting.revenueType,
                        amount: setting.amount.toString(),
                    };
                } else {
                    newEditData[service.id] = {
                        type: 'PERCENTAGE',
                        amount: '0',
                    };
                }
            });
            setEditData(newEditData);
        } catch (error) {
            console.error('Failed to load doctor settings:', error);
        }
    };

    const handleSave = async (serviceId: number) => {
        if (!selectedDoctor) return;
        const data = editData[serviceId];
        try {
            await adminService.assignRevenue({
                doctorId: selectedDoctor,
                serviceId: serviceId,
                revenueType: data.type,
                amount: Number(data.amount),
            });
            alert(t('admin.revenue.success'));
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to save revenue setting');
        }
    };

    const handleChange = (serviceId: number, field: 'type' | 'amount', value: string) => {
        setEditData(prev => ({
            ...prev,
            [serviceId]: {
                ...prev[serviceId],
                [field]: value,
            }
        }));
    };

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('admin.revenue.title')}</h1>
                <p className="text-slate-600">{t('admin.revenue.subtitle')}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow mb-6 searchable-dropdown">
                <label className="block text-sm font-medium text-slate-700 mb-2">{t('admin.revenue.selectDoctor')}</label>

                <div>
                    <div
                        className="flex items-center justify-between w-full px-3 py-2 border rounded-md cursor-pointer bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500"
                        onClick={() => setIsDropdownOpen(true)}
                    >
                        <input
                            type="text"
                            placeholder={selectedDoctorObj ? selectedDoctorObj.name : t('admin.revenue.chooseDoctor')}
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setIsDropdownOpen(true);
                                if (selectedDoctor && e.target.value !== '') {
                                    // Optionally clear selection if they start typing a new search
                                    // setSelectedDoctor(0);
                                    // setSelectedDoctorObj(null);
                                }
                            }}
                            className="w-full outline-none bg-transparent placeholder-slate-700 text-slate-900"
                        />
                        {isSearching ? (
                            <Loader2 className="h-4 w-4 animate-spin text-slate-400 shrink-0" />
                        ) : (
                            <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                        )}
                    </div>

                    {isDropdownOpen && (
                        <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                            {doctors.length === 0 ? (
                                <div className="px-4 py-3 text-sm text-slate-500 text-center">
                                    {isSearching ? t('common.loading') : t('reports.noData')}
                                </div>
                            ) : (
                                doctors.map(doctor => (
                                    <div
                                        key={doctor.id}
                                        className={`px-4 py-2 cursor-pointer text-sm hover:bg-slate-50 transition-colors ${selectedDoctor === doctor.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                                        onClick={() => {
                                            setSelectedDoctor(doctor.id);
                                            setSelectedDoctorObj(doctor);
                                            setSearchQuery('');
                                            setIsDropdownOpen(false);
                                        }}
                                    >
                                        {doctor.name}
                                    </div>
                                ))
                            )}
                        </div>
                    )}
                </div>
            </div>

            {selectedDoctor > 0 && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <table className="w-full">
                        <thead className="bg-slate-50 border-b border-slate-200">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.service')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.servicePrice')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.revenueType')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.amount')}</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200">
                            {services
                                .filter(service => {
                                    // Use the cached selectedDoctorObj instead of searching the volatile doctors array
                                    return selectedDoctorObj && service.clinics?.some(c => c.id === selectedDoctorObj.clinicId);
                                })
                                .map((service) => {
                                    const currentData = editData[service.id] || { type: 'PERCENTAGE', amount: '0' };
                                    return (
                                        <tr key={service.id} className="hover:bg-slate-50">
                                            <td className="px-6 py-4 font-medium text-slate-900">
                                                {service.name}
                                            </td>
                                            <td className="px-6 py-4 text-slate-600">
                                                ${Number(service.price).toFixed(2)}
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex gap-2">
                                                    <button
                                                        onClick={() => handleChange(service.id, 'type', 'PERCENTAGE')}
                                                        className={`px-3 py-1 rounded text-xs font-medium ${currentData.type === 'PERCENTAGE'
                                                            ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500'
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                            }`}
                                                    >
                                                        {t('admin.revenue.percentage')}
                                                    </button>
                                                    <button
                                                        onClick={() => handleChange(service.id, 'type', 'FIXED')}
                                                        className={`px-3 py-1 rounded text-xs font-medium ${currentData.type === 'FIXED'
                                                            ? 'bg-green-100 text-green-700 ring-2 ring-green-500'
                                                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                            }`}
                                                    >
                                                        {t('admin.revenue.fixed')}
                                                    </button>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="relative max-w-[120px]">
                                                    <Input
                                                        type="number"
                                                        min="0"
                                                        step="0.01"
                                                        value={currentData.amount}
                                                        onChange={(e) => handleChange(service.id, 'amount', e.target.value)}
                                                        className="pl-3 pr-6" // Make room for suffix
                                                    />
                                                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium bg-white pl-1">
                                                        {currentData.type === 'PERCENTAGE' ? '%' : '$'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleSave(service.id)}
                                                    className="bg-slate-800 hover:bg-slate-900"
                                                >
                                                    <Save className="h-4 w-4 mr-1" />
                                                    {t('admin.revenue.save')}
                                                </Button>
                                            </td>
                                        </tr>
                                    );
                                })}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
