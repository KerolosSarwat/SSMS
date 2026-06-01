import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import adminService from '@/services/adminService';
import type { Doctor, Service, Clinic } from '@/services/adminService';
import { Save, Loader2, ChevronDown, Users, UserCog, CheckCircle2, AlertCircle } from 'lucide-react';

type TabMode = 'perDoctor' | 'byClinic';

export default function Revenue() {
    const { t } = useTranslation();
    const [activeTab, setActiveTab] = useState<TabMode>('byClinic');

    // Shared data
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [services, setServices] = useState<Service[]>([]);
    const [clinics, setClinics] = useState<Clinic[]>([]);

    // Per-Doctor mode state
    const [selectedDoctor, setSelectedDoctor] = useState<number>(0);
    const [selectedDoctorObj, setSelectedDoctorObj] = useState<Doctor | null>(null);
    const [searchQuery, setSearchQuery] = useState('');
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [editData, setEditData] = useState<{
        [serviceId: number]: { type: 'FIXED' | 'PERCENTAGE', amount: string }
    }>({});

    // By Clinic mode state
    const [selectedClinic, setSelectedClinic] = useState<number>(0);
    const [selectedClinicObj, setSelectedClinicObj] = useState<Clinic | null>(null);
    const [selectedServiceId, setSelectedServiceId] = useState<number>(0);
    const [bulkType, setBulkType] = useState<'FIXED' | 'PERCENTAGE'>('PERCENTAGE');
    const [bulkAmount, setBulkAmount] = useState('');
    const [isBulkSaving, setIsBulkSaving] = useState(false);
    const [bulkResult, setBulkResult] = useState<{ message: string; doctors: string[] } | null>(null);
    const [bulkError, setBulkError] = useState<string | null>(null);
    const [clinicDoctors, setClinicDoctors] = useState<Doctor[]>([]);
    const [isClinicDropdownOpen, setIsClinicDropdownOpen] = useState(false);
    const [clinicSearchQuery, setClinicSearchQuery] = useState('');

    useEffect(() => {
        loadInitialData();
        const handleClickOutside = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.searchable-dropdown')) {
                setIsDropdownOpen(false);
                setIsClinicDropdownOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        if (selectedDoctor) loadDoctorSettings(selectedDoctor);
    }, [selectedDoctor]);

    useEffect(() => {
        const timer = setTimeout(() => { searchDoctors(searchQuery); }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    // When clinic changes, load doctors for that clinic
    useEffect(() => {
        if (selectedClinic) {
            loadClinicDoctors(selectedClinic);
            setSelectedServiceId(0);
            setBulkResult(null);
            setBulkError(null);
        }
    }, [selectedClinic]);

    const loadInitialData = async () => {
        try {
            const [doctorsData, servicesData, clinicsData] = await Promise.all([
                adminService.getAllDoctors({ limit: 20 }),
                adminService.getAllServices(),
                adminService.getAllClinics(),
            ]);
            setDoctors(Array.isArray(doctorsData) ? doctorsData : (doctorsData.doctors || []));
            setServices(Array.isArray(servicesData) ? servicesData : (servicesData.services || []));
            setClinics(Array.isArray(clinicsData) ? clinicsData : (clinicsData.clinics || []));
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

    const loadClinicDoctors = async (clinicId: number) => {
        try {
            const data = await adminService.getAllDoctors({ limit: 100 });
            const allDoctors = Array.isArray(data) ? data : (data.doctors || []);
            setClinicDoctors(allDoctors.filter(d => d.clinicId === clinicId));
        } catch (error) {
            console.error('Failed to load clinic doctors:', error);
        }
    };

    const loadDoctorSettings = async (doctorId: number) => {
        try {
            const settingsData = await adminService.getRevenueSettings(doctorId);
            const newEditData: typeof editData = {};
            services.forEach(service => {
                const setting = settingsData.find(s => s.serviceId === service.id);
                if (setting) {
                    newEditData[service.id] = { type: setting.revenueType, amount: setting.amount.toString() };
                } else {
                    newEditData[service.id] = { type: 'PERCENTAGE', amount: '0' };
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
                doctorId: selectedDoctor, serviceId, revenueType: data.type, amount: Number(data.amount),
            });
            alert(t('admin.revenue.success'));
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to save revenue setting');
        }
    };

    const handleChange = (serviceId: number, field: 'type' | 'amount', value: string) => {
        setEditData(prev => ({ ...prev, [serviceId]: { ...prev[serviceId], [field]: value } }));
    };

    const handleBulkSave = async () => {
        if (!selectedClinic || !selectedServiceId || !bulkAmount) return;
        setBulkResult(null);
        setBulkError(null);
        setIsBulkSaving(true);
        try {
            const result = await adminService.assignBulkRevenue({
                clinicId: selectedClinic,
                serviceId: selectedServiceId,
                revenueType: bulkType,
                amount: Number(bulkAmount),
            });
            setBulkResult(result);
        } catch (error: any) {
            setBulkError(error.response?.data?.error || 'Failed to apply bulk revenue settings');
        } finally {
            setIsBulkSaving(false);
        }
    };

    const clinicServices = services.filter(s => s.clinics?.some(c => c.id === selectedClinic));
    const selectedServiceObj = services.find(s => s.id === selectedServiceId);

    return (
        <div>
            <div className="mb-6">
                <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('admin.revenue.title')}</h1>
                <p className="text-slate-600">{t('admin.revenue.subtitle')}</p>
            </div>

            {/* Tab Switcher */}
            <div className="flex gap-1 mb-6 bg-slate-100 rounded-lg p-1 w-fit">
                <button
                    onClick={() => setActiveTab('byClinic')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'byClinic'
                            ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
                            : 'text-slate-600 hover:text-slate-800'
                    }`}
                >
                    <Users className="h-4 w-4" />
                    {t('admin.revenue.bulkMode', { defaultValue: 'By Clinic & Service' })}
                </button>
                <button
                    onClick={() => setActiveTab('perDoctor')}
                    className={`flex items-center gap-2 px-4 py-2.5 rounded-md text-sm font-medium transition-all ${
                        activeTab === 'perDoctor'
                            ? 'bg-white text-blue-700 shadow-sm ring-1 ring-slate-200'
                            : 'text-slate-600 hover:text-slate-800'
                    }`}
                >
                    <UserCog className="h-4 w-4" />
                    {t('admin.revenue.perDoctorMode', { defaultValue: 'Per Doctor' })}
                </button>
            </div>

            {/* ═══════ BY CLINIC & SERVICE TAB ═══════ */}
            {activeTab === 'byClinic' && (
                <div className="space-y-6">
                    <div className="bg-white p-6 rounded-lg shadow space-y-5">
                        {/* Clinic Selector */}
                        <div className="searchable-dropdown">
                            <label className="block text-sm font-medium text-slate-700 mb-2">
                                {t('admin.revenue.selectClinic', { defaultValue: 'Select Clinic' })}
                            </label>
                            <div>
                                <div
                                    className="flex items-center justify-between w-full px-3 py-2 border rounded-md cursor-pointer bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500"
                                    onClick={() => setIsClinicDropdownOpen(true)}
                                >
                                    <input
                                        type="text"
                                        placeholder={selectedClinicObj ? selectedClinicObj.name : t('admin.revenue.chooseClinic', { defaultValue: 'Choose a clinic...' })}
                                        value={clinicSearchQuery}
                                        onChange={(e) => { setClinicSearchQuery(e.target.value); setIsClinicDropdownOpen(true); }}
                                        className="w-full outline-none bg-transparent placeholder-slate-700 text-slate-900"
                                    />
                                    <ChevronDown className="h-4 w-4 text-slate-400 shrink-0" />
                                </div>
                                {isClinicDropdownOpen && (
                                    <div className="absolute z-10 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-auto">
                                        {clinics
                                            .filter(c => c.name.toLowerCase().includes(clinicSearchQuery.toLowerCase()))
                                            .map(clinic => (
                                                <div
                                                    key={clinic.id}
                                                    className={`px-4 py-2 cursor-pointer text-sm hover:bg-slate-50 transition-colors ${selectedClinic === clinic.id ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                                                    onClick={() => {
                                                        setSelectedClinic(clinic.id);
                                                        setSelectedClinicObj(clinic);
                                                        setClinicSearchQuery('');
                                                        setIsClinicDropdownOpen(false);
                                                    }}
                                                >
                                                    {clinic.name}
                                                </div>
                                            ))}
                                        {clinics.filter(c => c.name.toLowerCase().includes(clinicSearchQuery.toLowerCase())).length === 0 && (
                                            <div className="px-4 py-3 text-sm text-slate-500 text-center">{t('reports.noData')}</div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Service Selector */}
                        {selectedClinic > 0 && (
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-2">
                                    {t('admin.revenue.selectService', { defaultValue: 'Select Service' })}
                                </label>
                                {clinicServices.length === 0 ? (
                                    <p className="text-sm text-slate-500 italic">{t('admin.revenue.noServicesInClinic', { defaultValue: 'No services assigned to this clinic.' })}</p>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                                        {clinicServices.map(service => (
                                            <button
                                                key={service.id}
                                                onClick={() => { setSelectedServiceId(service.id); setBulkResult(null); setBulkError(null); }}
                                                className={`flex items-center justify-between p-3 rounded-lg border text-left text-sm transition-all ${
                                                    selectedServiceId === service.id
                                                        ? 'border-blue-500 bg-blue-50 text-blue-800 ring-2 ring-blue-200'
                                                        : 'border-slate-200 hover:border-slate-300 text-slate-700 hover:bg-slate-50'
                                                }`}
                                            >
                                                <span className="font-medium">{service.name}</span>
                                                <span className="text-xs text-slate-500">{Number(service.price).toFixed(2)} جنيه</span>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* Revenue Config + Apply */}
                        {selectedServiceId > 0 && (
                            <div className="border-t pt-5 space-y-4">
                                <h3 className="text-sm font-semibold text-slate-800">
                                    {t('admin.revenue.configureRevenue', { defaultValue: 'Configure Revenue' })}
                                    {selectedServiceObj && <span className="ml-1 font-normal text-slate-500">— {selectedServiceObj.name}</span>}
                                </h3>

                                <div className="flex flex-wrap items-end gap-4">
                                    {/* Revenue Type Toggle */}
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1.5">{t('admin.revenue.revenueType')}</label>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => setBulkType('PERCENTAGE')}
                                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                                    bulkType === 'PERCENTAGE'
                                                        ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {t('admin.revenue.percentage')}
                                            </button>
                                            <button
                                                onClick={() => setBulkType('FIXED')}
                                                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                                                    bulkType === 'FIXED'
                                                        ? 'bg-green-100 text-green-700 ring-2 ring-green-500'
                                                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                }`}
                                            >
                                                {t('admin.revenue.fixed')}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Amount Input */}
                                    <div>
                                        <label className="block text-xs font-medium text-slate-500 mb-1.5">{t('admin.revenue.amount')}</label>
                                        <div className="relative w-32">
                                            <Input
                                                type="number" min="0" step="0.01"
                                                value={bulkAmount}
                                                onChange={(e) => setBulkAmount(e.target.value)}
                                                className="pr-8"
                                                placeholder="e.g. 50"
                                            />
                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium">
                                                {bulkType === 'PERCENTAGE' ? '%' : 'جنيه'}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Apply Button */}
                                    <Button
                                        onClick={handleBulkSave}
                                        disabled={isBulkSaving || !bulkAmount}
                                        className="bg-blue-600 hover:bg-blue-700 h-10"
                                    >
                                        {isBulkSaving ? (
                                            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                        ) : (
                                            <Users className="h-4 w-4 mr-2" />
                                        )}
                                        {t('admin.revenue.applyToAll', { defaultValue: 'Apply to All Doctors' })}
                                    </Button>
                                </div>

                                {/* Affected doctors preview */}
                                {clinicDoctors.length > 0 && (
                                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                                        <p className="text-xs font-medium text-slate-500 mb-2">
                                            {t('admin.revenue.affectedDoctors', { defaultValue: 'Affected Doctors' })} ({clinicDoctors.length})
                                        </p>
                                        <div className="flex flex-wrap gap-1.5">
                                            {clinicDoctors.map(d => (
                                                <span key={d.id} className="bg-white border border-slate-200 text-slate-700 px-2.5 py-1 rounded-full text-xs font-medium">
                                                    {d.name}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {/* Success / Error feedback */}
                                {bulkResult && (
                                    <div className="flex items-start gap-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg p-4">
                                        <CheckCircle2 className="h-5 w-5 mt-0.5 shrink-0" />
                                        <div>
                                            <p className="font-medium text-sm">{bulkResult.message}</p>
                                            <p className="text-xs mt-1 text-emerald-600">{bulkResult.doctors.join(', ')}</p>
                                        </div>
                                    </div>
                                )}
                                {bulkError && (
                                    <div className="flex items-start gap-3 bg-red-50 border border-red-200 text-red-800 rounded-lg p-4">
                                        <AlertCircle className="h-5 w-5 mt-0.5 shrink-0" />
                                        <p className="font-medium text-sm">{bulkError}</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* ═══════ PER-DOCTOR TAB ═══════ */}
            {activeTab === 'perDoctor' && (
                <>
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
                                    onChange={(e) => { setSearchQuery(e.target.value); setIsDropdownOpen(true); }}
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
                                        .filter(service => selectedDoctorObj && service.clinics?.some(c => c.id === selectedDoctorObj.clinicId))
                                        .map((service) => {
                                            const currentData = editData[service.id] || { type: 'PERCENTAGE', amount: '0' };
                                            return (
                                                <tr key={service.id} className="hover:bg-slate-50">
                                                    <td className="px-6 py-4 font-medium text-slate-900">{service.name}</td>
                                                    <td className="px-6 py-4 text-slate-600">{Number(service.price).toFixed(2)} جنيه</td>
                                                    <td className="px-6 py-4">
                                                        <div className="flex gap-2">
                                                            <button
                                                                onClick={() => handleChange(service.id, 'type', 'PERCENTAGE')}
                                                                className={`px-3 py-1 rounded text-xs font-medium ${currentData.type === 'PERCENTAGE' ? 'bg-blue-100 text-blue-700 ring-2 ring-blue-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                                            >{t('admin.revenue.percentage')}</button>
                                                            <button
                                                                onClick={() => handleChange(service.id, 'type', 'FIXED')}
                                                                className={`px-3 py-1 rounded text-xs font-medium ${currentData.type === 'FIXED' ? 'bg-green-100 text-green-700 ring-2 ring-green-500' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
                                                            >{t('admin.revenue.fixed')}</button>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="relative max-w-[120px]">
                                                            <Input type="number" min="0" step="0.01" value={currentData.amount} onChange={(e) => handleChange(service.id, 'amount', e.target.value)} className="pl-3 pr-6" />
                                                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs font-medium bg-white pl-1">
                                                                {currentData.type === 'PERCENTAGE' ? '%' : 'جنيه'}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 text-right">
                                                        <Button size="sm" onClick={() => handleSave(service.id)} className="bg-slate-800 hover:bg-slate-900">
                                                            <Save className="h-4 w-4 mr-1" />{t('admin.revenue.save')}
                                                        </Button>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
