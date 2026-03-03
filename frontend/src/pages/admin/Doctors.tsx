import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import adminService from '@/services/adminService';
import type { Doctor, Clinic, DoctorsResponse } from '@/services/adminService';
import { Plus, Pencil, Stethoscope, Building2, Calendar, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import DoctorScheduleModal from '@/components/admin/DoctorScheduleModal';

export default function Doctors() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [editingDoctor, setEditingDoctor] = useState<Doctor | null>(null);
    const [scheduleDoctor, setScheduleDoctor] = useState<{ id: number; name: string } | null>(null);
    const { t } = useTranslation();

    // Form state
    const [formData, setFormData] = useState({
        name: '',
        specialization: '',
        clinicId: 0,
    });

    // Pagination & Search state
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(20);
    const [isLoading, setIsLoading] = useState(true);

    // Load clinics once for the form dropdown
    useEffect(() => {
        adminService.getAllClinics().then((data) => setClinics(data as Clinic[])).catch(console.error);
    }, []);

    const loadDoctors = useCallback(async (page?: number) => {
        try {
            setIsLoading(true);
            const pageToLoad = page ?? currentPage;
            const data = await adminService.getAllDoctors({
                page: pageToLoad,
                limit: pageSize,
                search: searchTerm,
            }) as DoctorsResponse;

            setDoctors(data.doctors);
            if (data.pagination) {
                setCurrentPage(data.pagination.page);
                setTotalPages(data.pagination.totalPages);
                setTotalCount(data.pagination.totalCount);
            }
        } catch (error) {
            console.error('Failed to load doctors:', error);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, pageSize, searchTerm]);

    useEffect(() => {
        loadDoctors(currentPage);
    }, [currentPage, pageSize]);

    const handleSearch = () => {
        setCurrentPage(1);
        loadDoctors(1);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (editingDoctor) {
                await adminService.updateDoctor(editingDoctor.id, {
                    name: formData.name,
                    specialization: formData.specialization,
                    clinicId: Number(formData.clinicId),
                });
            } else {
                await adminService.createDoctor({
                    name: formData.name,
                    specialization: formData.specialization,
                    clinicId: Number(formData.clinicId),
                });
            }
            setShowForm(false);
            setEditingDoctor(null);
            setFormData({ name: '', specialization: '', clinicId: 0 });
            loadDoctors(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.error || t('common.error.save'));
        }
    };

    const handleEdit = (doctor: Doctor) => {
        setEditingDoctor(doctor);
        setFormData({
            name: doctor.name,
            specialization: doctor.specialization || '',
            clinicId: doctor.clinicId,
        });
        setShowForm(true);
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('admin.doctors.title')}</h1>
                    <p className="text-slate-600">{t('admin.doctors.subtitle')}</p>
                </div>
                <Button onClick={() => {
                    setEditingDoctor(null);
                    setFormData({ name: '', specialization: '', clinicId: 0 });
                    setShowForm(true);
                }} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    {t('admin.doctors.add')}
                </Button>
            </div>

            {/* Search Bar */}
            <div className="flex gap-4 mb-6">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder={t('admin.doctors.searchPlaceholder', { defaultValue: 'Search doctors...' })}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        className="pl-9 bg-white"
                    />
                </div>
                <Button onClick={handleSearch} variant="secondary">
                    {t('common.search', { defaultValue: 'Search' })}
                </Button>
            </div>

            {showForm && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-md">
                        <h2 className="text-xl font-bold mb-4">
                            {editingDoctor ? t('admin.doctors.edit') : t('admin.doctors.addNew')}
                        </h2>
                        <form onSubmit={handleSubmit}>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('admin.doctors.name')}</label>
                                    <input
                                        type="text"
                                        required
                                        value={formData.name}
                                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder={t('admin.doctors.placeholderName')}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('admin.doctors.specialization')}</label>
                                    <input
                                        type="text"
                                        value={formData.specialization}
                                        onChange={(e) => setFormData({ ...formData, specialization: e.target.value })}
                                        className="w-full px-3 py-2 border rounded-md"
                                        placeholder={t('admin.doctors.placeholderSpec')}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-slate-700 mb-1">{t('admin.doctors.clinic')}</label>
                                    <select
                                        required
                                        value={formData.clinicId}
                                        onChange={(e) => setFormData({ ...formData, clinicId: Number(e.target.value) })}
                                        className="w-full px-3 py-2 border rounded-md"
                                    >
                                        <option value="">{t('admin.doctors.selectClinic')}</option>
                                        {clinics.map(clinic => (
                                            <option key={clinic.id} value={clinic.id}>{clinic.name}</option>
                                        ))}
                                    </select>
                                </div>
                            </div>
                            <div className="flex justify-end gap-2 mt-6">
                                <Button type="button" variant="outline" onClick={() => setShowForm(false)}>{t('admin.doctors.cancel')}</Button>
                                <Button type="submit" className="bg-blue-600 hover:bg-blue-700">{t('admin.doctors.save')}</Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {doctors.map((doctor) => (
                    <div key={doctor.id} className="bg-white p-4 rounded-lg shadow border border-slate-200">
                        <div className="flex justify-between items-start mb-2">
                            <div className="flex items-center gap-3">
                                <div className="h-10 w-10 bg-blue-100 rounded-full flex items-center justify-center">
                                    <Stethoscope className="h-5 w-5 text-blue-600" />
                                </div>
                                <div>
                                    <h3 className="font-semibold text-slate-900">{doctor.name}</h3>
                                    <p className="text-sm text-slate-500">{doctor.specialization || t('admin.doctors.generalPractitioner')}</p>
                                </div>
                            </div>
                            <Button variant="ghost" size="sm" onClick={() => handleEdit(doctor)}>
                                <Pencil className="h-4 w-4 text-slate-400 hover:text-blue-600" />
                            </Button>
                        </div>
                        <div className="flex items-center gap-2 mt-2 text-sm text-slate-600 bg-slate-50 p-2 rounded">
                            <Building2 className="h-4 w-4" />
                            <span>{doctor.clinic?.name || t('admin.doctors.noClinic')}</span>
                        </div>
                        <Button
                            onClick={() => setScheduleDoctor({ id: doctor.id, name: doctor.name })}
                            variant="outline"
                            size="sm"
                            className="w-full mt-2"
                        >
                            <Calendar className="h-4 w-4 mr-2" />
                            {t('admin.schedules.manage')}
                        </Button>
                    </div>
                ))}
            </div>

            {/* Pagination Controls */}
            {doctors.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white border border-slate-200 rounded-lg mt-6 gap-3">
                    {/* Left: page size selector + results text */}
                    <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                            <label className="text-sm text-slate-600">
                                {t('pagination.rowsPerPage', { defaultValue: 'Rows per page' })}:
                            </label>
                            <select
                                value={pageSize}
                                onChange={(e) => {
                                    setPageSize(Number(e.target.value));
                                    setCurrentPage(1);
                                }}
                                className="px-2 py-1 text-sm border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white"
                            >
                                <option value={20}>20</option>
                                <option value={50}>50</option>
                                <option value={100}>100</option>
                            </select>
                        </div>
                        <span className="text-sm text-slate-600">
                            {t('pagination.showing', {
                                defaultValue: 'Showing {{from}} to {{to}} of {{total}} results',
                                from: Math.min((currentPage - 1) * pageSize + 1, totalCount),
                                to: Math.min(currentPage * pageSize, totalCount),
                                total: totalCount,
                            })}
                        </span>
                    </div>

                    {/* Right: pagination buttons */}
                    <div className="flex items-center gap-1">
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(1)}
                            disabled={currentPage === 1 || isLoading}
                            className="px-2"
                        >
                            <ChevronsLeft className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage - 1)}
                            disabled={currentPage === 1 || isLoading}
                            className="px-2"
                        >
                            <ChevronLeft className="h-4 w-4" />
                        </Button>

                        {/* Page number buttons */}
                        {(() => {
                            const pages: (number | string)[] = [];
                            const maxVisible = 5;
                            let startPage = Math.max(1, currentPage - Math.floor(maxVisible / 2));
                            let endPage = Math.min(totalPages, startPage + maxVisible - 1);
                            if (endPage - startPage + 1 < maxVisible) {
                                startPage = Math.max(1, endPage - maxVisible + 1);
                            }

                            if (startPage > 1) {
                                pages.push(1);
                                if (startPage > 2) pages.push('...');
                            }
                            for (let i = startPage; i <= endPage; i++) {
                                pages.push(i);
                            }
                            if (endPage < totalPages) {
                                if (endPage < totalPages - 1) pages.push('...');
                                pages.push(totalPages);
                            }

                            return pages.map((p, i) =>
                                typeof p === 'string' ? (
                                    <span key={`ellipsis-${i}`} className="px-2 text-slate-400">...</span>
                                ) : (
                                    <Button
                                        key={p}
                                        variant={p === currentPage ? 'default' : 'outline'}
                                        size="sm"
                                        onClick={() => setCurrentPage(p)}
                                        disabled={isLoading}
                                        className={`min-w-[36px] ${p === currentPage ? 'bg-blue-600 text-white hover:bg-blue-700' : ''}`}
                                    >
                                        {p}
                                    </Button>
                                )
                            );
                        })()}

                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(currentPage + 1)}
                            disabled={currentPage === totalPages || isLoading}
                            className="px-2"
                        >
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setCurrentPage(totalPages)}
                            disabled={currentPage === totalPages || isLoading}
                            className="px-2"
                        >
                            <ChevronsRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>
            )}

            {scheduleDoctor && (
                <DoctorScheduleModal
                    doctorId={scheduleDoctor.id}
                    doctorName={scheduleDoctor.name}
                    onClose={() => setScheduleDoctor(null)}
                />
            )}
        </div>
    );
}
