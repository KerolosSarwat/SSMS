import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Pencil, Loader2, Stethoscope, X, Search, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import clinicService from '@/services/clinicService';
import type { Clinic, ClinicsResponse } from '@/services/clinicService';

export default function Clinics() {
    const [clinics, setClinics] = useState<Clinic[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [editingClinic, setEditingClinic] = useState<Clinic | null>(null);
    const { t } = useTranslation();

    // Form state
    const [name, setName] = useState('');
    const [maxBookings, setMaxBookings] = useState(50);

    // Pagination & Search state
    const [searchTerm, setSearchTerm] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(20);

    const loadClinics = useCallback(async (page?: number) => {
        try {
            setIsLoading(true);
            const pageToLoad = page ?? currentPage;
            const data = await clinicService.getAllClinics({
                page: pageToLoad,
                limit: pageSize,
                search: searchTerm,
            }) as ClinicsResponse;
            setClinics(data.clinics);
            if (data.pagination) {
                setCurrentPage(data.pagination.page);
                setTotalPages(data.pagination.totalPages);
                setTotalCount(data.pagination.totalCount);
            }
            setError('');
        } catch (err) {
            setError('Failed to load clinics');
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }, [currentPage, pageSize, searchTerm]);

    useEffect(() => {
        loadClinics(currentPage);
    }, [currentPage, pageSize]);

    // Added to trigger search cleanly
    const handleSearch = () => {
        setCurrentPage(1);
        loadClinics(1);
    };

    const handleOpenDialog = (clinic?: Clinic) => {
        if (clinic) {
            setEditingClinic(clinic);
            setName(clinic.name);
            setMaxBookings(clinic.maxBookingsPerDay);
        } else {
            setEditingClinic(null);
            setName('');
            setMaxBookings(50);
        }
        setIsDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setIsDialogOpen(false);
        setEditingClinic(null);
        setName('');
        setMaxBookings(50);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSaving(true);
            if (editingClinic) {
                await clinicService.updateClinic(editingClinic.id, {
                    name,
                    maxBookingsPerDay: maxBookings,
                });
            } else {
                await clinicService.createClinic({
                    name,
                    maxBookingsPerDay: maxBookings,
                });
            }
            handleCloseDialog();
            loadClinics(currentPage);
        } catch (err: any) {
            console.error('Save clinic error:', err);
            // Optionally show error toast or message
            alert(err.message || t('common.error.save'));
        } finally {
            setIsSaving(false);
        }
    };

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-full">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t('admin.clinics.title')}</h1>
                    <p className="text-slate-600">{t('admin.clinics.subtitle')}</p>
                </div>
                <Button onClick={() => handleOpenDialog()} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    {t('admin.clinics.add')}
                </Button>
            </div>

            {error && (
                <div className="bg-red-50 text-red-600 p-4 rounded-lg">
                    {error}
                </div>
            )}

            {/* Search Bar */}
            <div className="flex gap-4">
                <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <Input
                        placeholder={t('admin.clinics.searchPlaceholder', { defaultValue: 'Search clinics...' })}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                        className="pl-9"
                    />
                </div>
                <Button onClick={handleSearch} variant="secondary">
                    {t('common.search', { defaultValue: 'Search' })}
                </Button>
            </div>

            <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                <table className="w-full text-left text-sm">
                    <thead className="bg-slate-50 border-b border-slate-200">
                        <tr>
                            <th className="px-6 py-4 font-medium text-slate-500">{t('admin.clinics.name')}</th>
                            <th className="px-6 py-4 font-medium text-slate-500">{t('admin.clinics.maxBookings')}</th>
                            <th className="px-6 py-4 font-medium text-slate-500 text-right">{t('admin.clinics.actions')}</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                        {clinics.length === 0 ? (
                            <tr>
                                <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                                    {t('admin.clinics.noClinics')}
                                </td>
                            </tr>
                        ) : (
                            clinics.map((clinic) => (
                                <tr key={clinic.id} className="hover:bg-slate-50">
                                    <td className="px-6 py-4 font-medium text-slate-900">
                                        <div className="flex items-center gap-2">
                                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                                                <Stethoscope className="h-4 w-4" />
                                            </div>
                                            {clinic.name}
                                        </div>
                                    </td>
                                    <td className="px-6 py-4 text-slate-600">{clinic.maxBookingsPerDay}</td>
                                    <td className="px-6 py-4 text-right">
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => handleOpenDialog(clinic)}
                                        >
                                            <Pencil className="h-4 w-4 text-slate-500" />
                                        </Button>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {/* Pagination Controls */}
            {clinics.length > 0 && (
                <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 bg-white border border-t-0 border-slate-200 rounded-b-lg gap-3">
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

            {isDialogOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-lg shadow-lg w-full max-w-md max-h-[90vh] overflow-auto">
                        <div className="flex items-center justify-between p-6 border-b">
                            <h2 className="text-lg font-semibold text-slate-900">
                                {editingClinic ? t('admin.clinics.edit') : t('admin.clinics.add')}
                            </h2>
                            <button onClick={handleCloseDialog} className="text-slate-400 hover:text-slate-600">
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="text-sm font-medium text-slate-700 mb-1 block">{t('admin.clinics.name')}</label>
                                <Input
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    placeholder={t('admin.clinics.placeholderName')}
                                    required
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-slate-700 mb-1 block">{t('admin.clinics.maxBookings')}</label>
                                <Input
                                    type="number"
                                    min="1"
                                    value={maxBookings}
                                    onChange={(e) => setMaxBookings(parseInt(e.target.value) || 0)}
                                    required
                                />
                            </div>

                            <div className="flex justify-end gap-2 pt-4">
                                <Button type="button" variant="outline" onClick={handleCloseDialog}>
                                    {t('admin.clinics.cancel')}
                                </Button>
                                <Button type="submit" disabled={isSaving}>
                                    {isSaving ? t('admin.doctors.saving') : t('admin.clinics.save')}
                                </Button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
