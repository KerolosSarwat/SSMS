import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import adminService from '@/services/adminService';
import type { Service, Clinic } from '@/services/adminService';
import { Plus, Pencil, Tag, Clock, ChevronDown, X } from 'lucide-react';

export default function Services() {
    const [services, setServices] = useState<Service[]>([]);
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingService, setEditingService] = useState<Service | null>(null);
    const { t } = useTranslation();

    // Pagination & Search state
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [searchQuery, setSearchQuery] = useState('');
    const [clinicSearchQuery, setClinicSearchQuery] = useState('');
    const [isClinicDropdownOpen, setIsClinicDropdownOpen] = useState(false);
    const itemsPerPage = 10;

    // Form state
    const [formData, setFormData] = useState<{
        name: string;
        type: 'SERVICE' | 'SUPPLY';
        price: string;
        durationMins: number;
        clinicIds: number[];
    }>({
        name: '',
        type: 'SERVICE',
        price: '',
        durationMins: 30,
        clinicIds: [],
    });

    useEffect(() => {
        loadData();
    }, [page]); // Reload when page changes

    // Debounced search effect
    useEffect(() => {
        const timer = setTimeout(() => {
            setPage(1); // Reset to first page on new search
            loadData();
        }, 300);
        return () => clearTimeout(timer);
    }, [searchQuery]);

    const loadData = async () => {
        try {
            const [servicesData, clinicsData] = await Promise.all([
                adminService.getAllServices({ page, limit: itemsPerPage, search: searchQuery }),
                adminService.getAllClinics(),
            ]);

            // Handle paginated or non-paginated response gracefully
            if (servicesData && !Array.isArray(servicesData) && 'pagination' in servicesData) {
                setServices(servicesData.services);
                setTotalPages(servicesData.pagination.totalPages);
            } else {
                setServices(servicesData as Service[]);
                setTotalPages(1);
            }

            setClinics(Array.isArray(clinicsData) ? clinicsData : clinicsData.clinics);
        } catch (error) {
            console.error('Failed to load data:', error);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingService) {
                await adminService.updateService(editingService.id, {
                    name: formData.name,
                    type: formData.type,
                    price: Number(formData.price),
                    durationMins: Number(formData.durationMins),
                    clinicIds: formData.clinicIds,
                });
            } else {
                await adminService.createService({
                    name: formData.name,
                    type: formData.type,
                    price: Number(formData.price),
                    durationMins: Number(formData.durationMins),
                    clinicIds: formData.clinicIds,
                });
            }
            setShowForm(false);
            setEditingService(null);
            setFormData({ name: '', type: 'SERVICE', price: '', durationMins: 30, clinicIds: [] });
            loadData();
        } catch (error: any) {
            alert(error.response?.data?.error || t('common.error.save'));
        }
    };

    const handleEdit = (service: Service) => {
        setEditingService(service);
        setFormData({
            name: service.name,
            type: service.type || 'SERVICE',
            price: service.price.toString(),
            durationMins: service.durationMins,
            clinicIds: service.clinics?.map(c => c.id) || [],
        });
        setShowForm(true);
    };

    const toggleClinic = (clinicId: number) => {
        setFormData(prev => {
            const currentIds = prev.clinicIds;
            if (currentIds.includes(clinicId)) {
                return { ...prev, clinicIds: currentIds.filter(id => id !== clinicId) };
            } else {
                return { ...prev, clinicIds: [...currentIds, clinicId] };
            }
        });
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('admin.services.title')}</h1>
                    <p className="text-slate-600">{t('admin.services.subtitle')}</p>
                </div>
                <div className="flex gap-4">
                    <Input
                        type="text"
                        placeholder={t('common.search', 'Search...')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-64 bg-white"
                    />
                    <Button onClick={() => {
                        setEditingService(null);
                        setFormData({ name: '', type: 'SERVICE', price: '', durationMins: 30, clinicIds: [] });
                        setShowForm(true);
                    }} className="bg-blue-600 hover:bg-blue-700">
                        <Plus className="h-4 w-4 mr-2" />
                        {t('admin.services.add')}
                    </Button>
                </div>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        <h2 className="text-xl font-bold mb-4">
                            {editingService ? t('admin.services.edit') : t('admin.services.add')}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <Label className="mb-2 block">{t('admin.services.name')}</Label>
                                    <Input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        placeholder={t('admin.services.placeholderName')}
                                    />
                                </div>
                                <div>
                                    <Label className="mb-2 block">Type</Label>
                                    <select
                                        className="flex h-10 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-sm ring-offset-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-950 focus-visible:ring-offset-2"
                                        value={formData.type}
                                        onChange={(e) => setFormData({ ...formData, type: e.target.value as 'SERVICE' | 'SUPPLY' })}
                                    >
                                        <option value="SERVICE">Medical Service</option>
                                        <option value="SUPPLY">Supply / Medication</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <Label className="mb-2 block">{t('admin.services.price')}</Label>
                                        <Input
                                            type="number"
                                            required
                                            min="0"
                                            step="0.01"
                                            value={formData.price}
                                            onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                        />
                                    </div>
                                    <div>
                                        <Label className="mb-2 block">{t('admin.services.duration')}</Label>
                                        <Input
                                            type="number"
                                            required
                                            min="5"
                                            step="5"
                                            value={formData.durationMins}
                                            onChange={(e) => setFormData({ ...formData, durationMins: Number(e.target.value) })}
                                        />
                                    </div>
                                </div>
                                <div>
                                    <Label className="mb-2 block">{t('admin.services.assignedClinics')}</Label>

                                    {/* Selected Clinics Chips */}
                                    <div className="flex flex-wrap gap-2 mb-2">
                                        {formData.clinicIds.map(id => {
                                            const clinic = clinics.find(c => c.id === id);
                                            if (!clinic) return null;
                                            return (
                                                <span key={id} className="inline-flex items-center gap-1 bg-blue-100 text-blue-800 text-sm px-2.5 py-1 rounded-full">
                                                    {clinic.name}
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleClinic(id)}
                                                        className="hover:bg-blue-200 rounded-full p-0.5"
                                                    >
                                                        <X className="h-3 w-3" />
                                                    </button>
                                                </span>
                                            );
                                        })}
                                    </div>

                                    {/* Searchable Dropdown */}
                                    <div className="relative">
                                        <div
                                            className="flex items-center justify-between w-full px-3 py-2 border rounded-md cursor-text bg-white focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-blue-500"
                                            onClick={() => setIsClinicDropdownOpen(true)}
                                        >
                                            <input
                                                type="text"
                                                className="w-full outline-none text-sm placeholder-slate-400 bg-transparent"
                                                placeholder="Search and select clinics..."
                                                value={clinicSearchQuery}
                                                onChange={(e) => {
                                                    setClinicSearchQuery(e.target.value);
                                                    setIsClinicDropdownOpen(true);
                                                }}
                                                onFocus={() => setIsClinicDropdownOpen(true)}
                                            />
                                            <ChevronDown className="h-4 w-4 text-slate-400 ml-2 flex-shrink-0" />
                                        </div>

                                        {isClinicDropdownOpen && (
                                            <>
                                                <div
                                                    className="fixed inset-0 z-10"
                                                    onClick={() => setIsClinicDropdownOpen(false)}
                                                />
                                                <div className="absolute z-20 w-full mt-1 bg-white border rounded-md shadow-lg max-h-60 overflow-y-auto">
                                                    {clinics
                                                        .filter(c => c.name.toLowerCase().includes(clinicSearchQuery.toLowerCase()))
                                                        .map(clinic => {
                                                            const isSelected = formData.clinicIds.includes(clinic.id);
                                                            return (
                                                                <div
                                                                    key={clinic.id}
                                                                    className={`px-3 py-2 text-sm cursor-pointer hover:bg-slate-50 flex items-center justify-between ${isSelected ? 'bg-blue-50 text-blue-700 font-medium' : 'text-slate-700'}`}
                                                                    onClick={() => {
                                                                        toggleClinic(clinic.id);
                                                                        // Optional: clear search after picking
                                                                        // setClinicSearchQuery(''); 
                                                                    }}
                                                                >
                                                                    {clinic.name}
                                                                    {isSelected && <span className="text-blue-600 text-xs text-right">Selected</span>}
                                                                </div>
                                                            );
                                                        })}
                                                    {clinics.filter(c => c.name.toLowerCase().includes(clinicSearchQuery.toLowerCase())).length === 0 && (
                                                        <div className="px-3 py-4 text-sm text-slate-500 text-center">
                                                            No clinics found matching "{clinicSearchQuery}"
                                                        </div>
                                                    )}
                                                </div>
                                            </>
                                        )}
                                    </div>

                                    {formData.clinicIds.length === 0 && (
                                        <p className="text-xs text-red-500 mt-1">{t('admin.services.selectClinics')}</p>
                                    )}
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t('admin.services.cancel')}</Button>
                                <Button type="submit" disabled={formData.clinicIds.length === 0} className="bg-blue-600 hover:bg-blue-700">{t('admin.services.save')}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-lg shadow overflow-hidden">
                <table className="w-full">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.revenue.service')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.services.name')}</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.doctors.clinic')}</th>
                            <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">{t('admin.clinics.actions')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {services.map((service) => (
                            <tr key={service.id} className="hover:bg-slate-50">
                                <td className="px-6 py-4">
                                    <div className="font-semibold text-slate-900">{service.name}</div>
                                </td>
                                <td className="px-6 py-4">
                                    <span className={`px-2 py-1 text-xs rounded-full ${service.type === 'SUPPLY' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'}`}>
                                        {service.type === 'SUPPLY' ? 'Supply' : 'Service'}
                                    </span>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex gap-4 text-sm text-slate-600">
                                        <div className="flex items-center gap-1">
                                            <Tag className="h-4 w-4 text-emerald-600" />
                                            {Number(service.price).toFixed(2)} جنيه
                                        </div>
                                        <div className="flex items-center gap-1">
                                            <Clock className="h-4 w-4 text-blue-600" />
                                            {service.durationMins}m
                                        </div>
                                    </div>
                                </td>
                                <td className="px-6 py-4">
                                    <div className="flex flex-wrap gap-1">
                                        {service.clinics?.map(clinic => (
                                            <span key={clinic.id} className="bg-slate-100 text-slate-600 px-2 py-0.5 rounded text-xs">
                                                {clinic.name}
                                            </span>
                                        ))}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-right">
                                    <Button variant="ghost" size="sm" onClick={() => handleEdit(service)}>
                                        <Pencil className="h-4 w-4 text-slate-400 hover:text-blue-600" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
                {/* Pagination Controls */}
                {totalPages > 1 && (
                    <div className="bg-white px-4 py-3 border-t border-slate-200 flex items-center justify-between sm:px-6">
                        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                            <div>
                                <p className="text-sm text-slate-700">
                                    Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                                </p>
                            </div>
                            <div>
                                <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => Math.max(1, p - 1))}
                                        disabled={page === 1}
                                        className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50"
                                    >
                                        Previous
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                        disabled={page === totalPages}
                                        className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-slate-300 bg-white text-sm font-medium text-slate-500 hover:bg-slate-50"
                                    >
                                        Next
                                    </Button>
                                </nav>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
