import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { reportService } from '@/services/reportService';
import PrintableTicket from '@/components/booking/PrintableTicket';
import type { Reservation, ReservationFilters } from '@/services/reportService';
import { Calendar, Search, Filter, XCircle, DollarSign, Printer, Info, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';

export default function Reservations() {
    const [reservations, setReservations] = useState<Reservation[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        total: 0,
        confirmed: 0,
        cancelled: 0,
        completed: 0,
        totalAmount: 0,
    });

    const [filters, setFilters] = useState<ReservationFilters>({});
    const [searchTerm, setSearchTerm] = useState('');
    const [showFilters, setShowFilters] = useState(false);
    const { t } = useTranslation();

    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [totalCount, setTotalCount] = useState(0);
    const [pageSize, setPageSize] = useState(20);

    const loadReservations = useCallback(async (page?: number) => {
        try {
            setLoading(true);
            const pageToLoad = page ?? currentPage;
            const data = await reportService.getAllReservations({
                ...filters,
                page: pageToLoad,
                limit: pageSize,
            });
            setReservations(data.appointments);
            setStats(data.stats);
            if (data.pagination) {
                setCurrentPage(data.pagination.page);
                setTotalPages(data.pagination.totalPages);
                setTotalCount(data.pagination.totalCount);
            }
        } catch (error: any) {
            console.error('Failed to load reservations:', error);
        } finally {
            setLoading(false);
        }
    }, [filters, currentPage, pageSize]);

    useEffect(() => {
        loadReservations(currentPage);
    }, [filters, currentPage, pageSize]);

    const handleSearch = () => {
        setCurrentPage(1);
        setFilters({ ...filters, search: searchTerm });
    };

    const handleCancelAppointment = async (id: number) => {
        if (!confirm(t('reservations.confirmCancel'))) {
            return;
        }

        try {
            await reportService.cancelAppointment(id);
            loadReservations(currentPage);
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to cancel appointment');
        }
    };

    const handlePrint = () => {
        window.print();
    };

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
        });
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true,
        });
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'CONFIRMED':
                return 'bg-blue-100 text-blue-800';
            case 'CANCELLED':
                return 'bg-red-100 text-red-800';
            case 'COMPLETED':
                return 'bg-green-100 text-green-800';
            default:
                return 'bg-gray-100 text-gray-800';
        }
    };

    const [selectedTicket, setSelectedTicket] = useState<Reservation | null>(null);
    const [selectedDetail, setSelectedDetail] = useState<Reservation | null>(null);

    const handleReprint = (reservation: Reservation) => {
        setSelectedTicket(reservation);
    };

    const getServiceTotal = (reservation: Reservation) => {
        return reservation.services?.reduce((sum: number, as: any) => sum + Number(as.price), 0) || 0;
    };

    const getDiscountedTotal = (reservation: Reservation) => {
        const total = getServiceTotal(reservation);
        const rate = reservation.patient?.externalParty?.discountRate || 0;
        return total * (1 - rate / 100);
    };

    return (
        <>
            <style>{`
                @media print {
                    body * {
                        visibility: hidden;
                    }
                    .printable-content, .printable-content * {
                        visibility: visible;
                    }
                    .printable-content {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    /* When reprint modal is open, show only the ticket */
                    .reprint-modal-content .printable-ticket-content,
                    .reprint-modal-content .printable-ticket-content * {
                        visibility: visible !important;
                    }
                    .reprint-modal-content .printable-ticket-content {
                        position: fixed !important;
                        left: 0 !important;
                        top: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-header {
                        display: block !important;
                    }
                }
                /* NOTE: No @page rule here — PrintableTicket injects its own A6 @page rule */
                .print-header {
                    display: none;
                }
            `}</style>

            {/* Reprint Modal */}
            {selectedTicket && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white p-6 rounded-lg w-full max-w-4xl max-h-[90vh] overflow-y-auto relative reprint-modal-content">
                        <div className="flex justify-between items-center mb-4 no-print">
                            <h2 className="text-xl font-bold">{t('reservations.reprintTicket')}</h2>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedTicket(null)}>
                                <XCircle className="h-6 w-6" />
                            </Button>
                        </div>

                        <div className="border p-4 rounded bg-slate-50 overflow-auto max-h-[70vh] flex justify-center">
                            {/* We wrap PrintableTicket to controlling print scope */}
                            <div className="printable-ticket-wrapper w-full">
                                <PrintableTicket booking={selectedTicket} isReprint />
                            </div>
                        </div>

                        <div className="flex justify-end gap-4 mt-4 no-print">
                            <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                                {t('common.close')}
                            </Button>
                            <Button
                                onClick={() => window.print()}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Printer className="h-4 w-4 mr-2" />
                                {t('reservations.print')}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Detail Modal */}
            {selectedDetail && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 no-print">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
                        {/* Modal header */}
                        <div className="flex justify-between items-center p-5 border-b border-slate-200">
                            <h2 className="text-lg font-bold text-slate-900">
                                {t('reservations.table.number')}: <span className="font-mono">{selectedDetail.reservationNumber}</span>
                            </h2>
                            <Button variant="ghost" size="icon" onClick={() => setSelectedDetail(null)}>
                                <XCircle className="h-5 w-5" />
                            </Button>
                        </div>

                        <div className="p-5 space-y-4">
                            {/* Status badge and Queue Number */}
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <span className="text-sm text-slate-500">{t('reservations.table.status')}:</span>
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(selectedDetail.status)}`}>
                                        {selectedDetail.status}
                                    </span>
                                </div>
                                {selectedDetail.queueNumber !== null && selectedDetail.queueNumber !== undefined && (
                                    <div className="flex items-center gap-2 bg-blue-50 px-3 py-1 rounded-full border border-blue-100">
                                        <span className="text-sm text-blue-700 font-semibold">{t('booking.ticket.queueNumber', { defaultValue: 'Queue Number' })}:</span>
                                        <span className="text-lg font-bold text-blue-900">{selectedDetail.queueNumber}</span>
                                    </div>
                                )}
                            </div>

                            {/* Patient */}
                            <div className="bg-slate-50 rounded-lg p-3">
                                <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('reservations.table.patient')}</p>
                                <p className="font-semibold text-slate-900">
                                    {selectedDetail.patient.firstName} {selectedDetail.patient.lastName}
                                </p>
                                <p className="text-sm text-slate-500">{selectedDetail.patient.mRN}</p>
                                {selectedDetail.patient.phone && (
                                    <p className="text-sm text-slate-500">{selectedDetail.patient.phone}</p>
                                )}
                            </div>

                            {/* Doctor & Clinic */}
                            <div className="grid grid-cols-2 gap-3">
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('reservations.table.doctor')}</p>
                                    <p className="font-semibold text-slate-900">{selectedDetail.doctor.name}</p>
                                </div>
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('reservations.table.clinic')}</p>
                                    <p className="font-semibold text-slate-900">{selectedDetail.clinic.name}</p>
                                </div>
                            </div>

                            {/* Date/Time */}
                            <div className="bg-slate-50 rounded-lg p-3">
                                <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('reservations.table.dateTime')}</p>
                                <p className="font-semibold text-slate-900">
                                    {formatDate(selectedDetail.startTime)} — {formatTime(selectedDetail.startTime)}
                                </p>
                            </div>

                            {/* Services */}
                            <div className="bg-slate-50 rounded-lg p-3">
                                <p className="text-xs text-slate-500 mb-2 uppercase tracking-wider">{t('reservations.table.service')}</p>
                                <div className="space-y-1">
                                    {selectedDetail.services?.map((as: any, i: number) => (
                                        <div key={as.id} className="flex justify-between text-sm">
                                            <span className="text-slate-700">{i + 1}. {as.service.name}</span>
                                            <span className="font-medium text-slate-900">EGP {Number(as.price).toFixed(2)}</span>
                                        </div>
                                    ))}
                                </div>
                                <div className="border-t border-slate-200 mt-2 pt-2 flex justify-between">
                                    <span className="font-semibold text-slate-700">{t('reservations.table.price')}</span>
                                    <span className="font-bold text-slate-900">EGP {getDiscountedTotal(selectedDetail).toFixed(2)}</span>
                                </div>
                            </div>

                            {/* External Party / Discount */}
                            {selectedDetail.patient?.externalParty && (
                                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                                    <p className="text-xs text-green-700 mb-1 uppercase tracking-wider font-semibold">
                                        {t('booking.patient.externalParty', { defaultValue: 'External Party' })}
                                    </p>
                                    <p className="font-semibold text-green-900">{selectedDetail.patient.externalParty.name}</p>
                                    <div className="mt-2 text-sm space-y-1">
                                        <div className="flex justify-between">
                                            <span className="text-green-700">{t('admin.externalParties.discountRate', { defaultValue: 'Discount Rate' })}:</span>
                                            <span className="font-bold text-green-900">{selectedDetail.patient.externalParty.discountRate}%</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-green-700">{t('reservations.detail.deduction', { defaultValue: 'Deduction' })}:</span>
                                            <span className="font-bold text-red-600">
                                                - EGP {(getServiceTotal(selectedDetail) - getDiscountedTotal(selectedDetail)).toFixed(2)}
                                            </span>
                                        </div>
                                        <div className="flex justify-between border-t border-green-200 pt-1">
                                            <span className="text-green-700 font-semibold">{t('reservations.detail.finalAmount', { defaultValue: 'Final Amount' })}:</span>
                                            <span className="font-bold text-green-900">
                                                EGP {getDiscountedTotal(selectedDetail).toFixed(2)}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Created By & Cancelled By */}
                            <div className="bg-slate-50 rounded-lg p-3 grid grid-cols-2 gap-3">
                                <div>
                                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('reservations.table.createdBy')}</p>
                                    <p className="font-semibold text-slate-900">{selectedDetail.createdBy?.username || 'N/A'}</p>
                                </div>
                                {selectedDetail.status === 'CANCELLED' && selectedDetail.cancelledBy && (
                                    <div>
                                        <p className="text-xs text-red-500 mb-1 uppercase tracking-wider">{t('reservations.actions.cancelledBy', { defaultValue: 'Cancelled By' })}</p>
                                        <p className="font-semibold text-red-900">{selectedDetail.cancelledBy.username}</p>
                                    </div>
                                )}
                            </div>

                            {/* Payment Info */}
                            {selectedDetail.invoice && (
                                <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                                    <p className="text-xs text-amber-700 mb-2 uppercase tracking-wider font-semibold">
                                        {t('payment.partialPayment', { defaultValue: 'Payment Details' })}
                                    </p>
                                    <div className="text-sm space-y-1">
                                        <div className="flex justify-between">
                                            <span className="text-amber-700">{t('reservations.table.price', { defaultValue: 'Total Amount' })}:</span>
                                            <span className="font-bold text-slate-900">EGP {Number(selectedDetail.invoice.amount).toFixed(2)}</span>
                                        </div>
                                        <div className="flex justify-between">
                                            <span className="text-amber-700">{t('payment.paidAmount', { defaultValue: 'Amount Paid' })}:</span>
                                            <span className="font-bold text-green-700">EGP {Number(selectedDetail.invoice.paidAmount).toFixed(2)}</span>
                                        </div>
                                        {Number(selectedDetail.invoice.paidAmount) < Number(selectedDetail.invoice.amount) && (
                                            <div className="flex justify-between">
                                                <span className="text-amber-700">{t('payment.remainingBalance', { defaultValue: 'Remaining Balance' })}:</span>
                                                <span className="font-bold text-red-600">
                                                    EGP {(Number(selectedDetail.invoice.amount) - Number(selectedDetail.invoice.paidAmount)).toFixed(2)}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex justify-between border-t border-amber-200 pt-1 mt-1">
                                            <span className="text-amber-700 font-semibold">{t('payment.statusLabel', { defaultValue: 'Status' })}:</span>
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${selectedDetail.invoice.status === 'PAID' ? 'bg-green-100 text-green-800' :
                                                selectedDetail.invoice.status === 'PARTIALLY_PAID' ? 'bg-amber-100 text-amber-800' :
                                                    'bg-slate-100 text-slate-800'
                                                }`}>
                                                {selectedDetail.invoice.status === 'PAID' ? t('payment.status.paid', { defaultValue: 'Paid' }) :
                                                    selectedDetail.invoice.status === 'PARTIALLY_PAID' ? t('payment.status.partiallyPaid', { defaultValue: 'Partially Paid' }) :
                                                        t('payment.status.pending', { defaultValue: 'Pending' })}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* Notes */}
                            {selectedDetail.notes && (
                                <div className="bg-slate-50 rounded-lg p-3">
                                    <p className="text-xs text-slate-500 mb-1 uppercase tracking-wider">{t('booking.patient.notes', { defaultValue: 'Notes' })}</p>
                                    <p className="text-sm text-slate-700">{selectedDetail.notes}</p>
                                </div>
                            )}
                        </div>

                        {/* Modal footer */}
                        <div className="flex justify-end gap-3 p-5 border-t border-slate-200">
                            <Button variant="outline" onClick={() => setSelectedDetail(null)}>
                                {t('common.close')}
                            </Button>
                            <Button
                                onClick={() => { setSelectedDetail(null); handleReprint(selectedDetail); }}
                                className="bg-blue-600 hover:bg-blue-700"
                            >
                                <Printer className="h-4 w-4 mr-2" />
                                {t('reservations.printTicket')}
                            </Button>
                        </div>
                    </div>
                </div>
            )}

            {/* Hidden div for printing specific ticket directly if needed, 
                though window.print() prints the whole page. 
                With current CSS logic, we rely on the modal being open or 
                we can clone it into a print-only area. 
                Actually, relying on the modal being open and using media queries 
                to hide everything else is the standard "quick" way.
                However, existing media print hides body *.
                We need to adjust that logic.
            */}

            <div className={`printable-content ${selectedTicket ? 'hidden' : ''}`}>
                <div className="print-header mb-6 text-center border-b-2 border-slate-300 pb-4">
                    <h1 className="text-3xl font-bold text-slate-900">{t('app.name')} - {t('reservations.title')}</h1>
                    <p className="text-slate-600">Generated on {new Date().toLocaleDateString('en-US')}</p>
                </div>

                <div className="mb-6 flex justify-between items-center">
                    <div>
                        <h1 className="text-3xl font-bold text-slate-900 mb-2">{t('reservations.title')}</h1>
                        <p className="text-slate-600">{t('reservations.subtitle')}</p>
                    </div>
                    <Button onClick={handlePrint} className="no-print bg-blue-600 hover:bg-blue-700">
                        <Printer className="h-4 w-4 mr-2" />
                        {t('reservations.print')}
                    </Button>
                </div>

                {/* Statistics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg shadow border border-slate-200">
                        <p className="text-sm text-slate-600 mb-1">Total</p>
                        <p className="text-2xl font-bold text-slate-900">{stats.total}</p>
                    </div>
                    <div className="bg-blue-50 p-4 rounded-lg shadow border border-blue-200">
                        <p className="text-sm text-blue-600 mb-1">{t('reservations.status.confirmed')}</p>
                        <p className="text-2xl font-bold text-blue-900">{stats.confirmed}</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg shadow border border-green-200">
                        <p className="text-sm text-green-600 mb-1">{t('reservations.status.completed')}</p>
                        <p className="text-2xl font-bold text-green-900">{stats.completed}</p>
                    </div>
                    <div className="bg-red-50 p-4 rounded-lg shadow border border-red-200">
                        <p className="text-sm text-red-600 mb-1">{t('reservations.status.cancelled')}</p>
                        <p className="text-2xl font-bold text-red-900">{stats.cancelled}</p>
                    </div>
                    <div className="bg-emerald-50 p-4 rounded-lg shadow border border-emerald-200">
                        <div className="flex items-center gap-2 mb-1">
                            <DollarSign className="h-4 w-4 text-emerald-600" />
                            <p className="text-sm text-emerald-600">{t('dashboard.stats.revenue')}</p>
                        </div>
                        <p className="text-2xl font-bold text-emerald-900">
                            {stats.totalAmount.toFixed(2)} جنيه
                        </p>
                    </div>
                </div>

                {/* Search and Filters */}
                <div className="bg-white p-4 rounded-lg shadow mb-6 no-print">
                    <div className="flex gap-4 mb-4">
                        <div className="flex-1 flex gap-2">
                            <input
                                type="text"
                                placeholder={t('reservations.searchPlaceholder')}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                                className="flex-1 px-4 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <Button onClick={handleSearch} className="bg-blue-600 hover:bg-blue-700">
                                <Search className="h-4 w-4 mr-2" />
                                {t('reservations.search')}
                            </Button>
                        </div>
                        <Button
                            variant="outline"
                            onClick={() => setShowFilters(!showFilters)}
                            className="flex items-center gap-2"
                        >
                            <Filter className="h-4 w-4" />
                            {t('reservations.filters')}
                        </Button>
                    </div>

                    {showFilters && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t('reservations.filter.startDate')}
                                </label>
                                <input
                                    type="date"
                                    value={filters.startDate || ''}
                                    onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t('reservations.filter.endDate')}
                                </label>
                                <input
                                    type="date"
                                    value={filters.endDate || ''}
                                    onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t('reservations.filter.status')}
                                </label>
                                <select
                                    value={filters.status || ''}
                                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                                    className="w-full px-3 py-2 border border-slate-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                >
                                    <option value="">{t('reservations.filter.allStatuses')}</option>
                                    <option value="CONFIRMED">{t('reservations.status.confirmed')}</option>
                                    <option value="CANCELLED">{t('reservations.status.cancelled')}</option>
                                    <option value="COMPLETED">{t('reservations.status.completed')}</option>
                                </select>
                            </div>
                        </div>
                    )}
                </div>

                {/* Reservations Table */}
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {loading ? (
                        <div className="p-8 text-center text-slate-600">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-4 border-blue-500 border-t-transparent mb-3"></div>
                            <p>{t('common.loading', { defaultValue: 'Loading reservations...' })}</p>
                        </div>
                    ) : reservations.length === 0 ? (
                        <div className="p-8 text-center text-slate-600">No reservations found</div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <table className="w-full">
                                    <thead className="bg-slate-50 border-b border-slate-200">
                                        <tr>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('booking.ticket.queueNumber', { defaultValue: 'Queue' })}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.number')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.patient')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.clinic')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.doctor')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.dateTime')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.price')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.status')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider">
                                                {t('reservations.table.createdBy')}
                                            </th>
                                            <th className="px-4 py-3 text-left text-xs font-medium text-slate-600 uppercase tracking-wider no-print">
                                                {t('reservations.table.actions')}
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-200">
                                        {reservations.map((reservation) => (
                                            <tr key={reservation.id} className="hover:bg-slate-50">
                                                <td className="px-4 py-3 text-sm font-bold text-blue-700">
                                                    {reservation.queueNumber || '-'}
                                                </td>
                                                <td className="px-4 py-3 text-xs font-mono text-slate-500">
                                                    {reservation.reservationNumber}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-900">
                                                    <div>
                                                        <p className="font-medium">
                                                            {reservation.patient.firstName}{' '}
                                                            {reservation.patient.lastName}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {reservation.patient.mRN}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-900">
                                                    {reservation.clinic.name}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-900">
                                                    {reservation.doctor.name}
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-900">
                                                    <div>
                                                        <p className="flex items-center gap-1">
                                                            <Calendar className="h-3 w-3" />
                                                            {formatDate(reservation.startTime)}
                                                        </p>
                                                        <p className="text-xs text-slate-500">
                                                            {formatTime(reservation.startTime)}
                                                        </p>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm font-medium text-slate-900">
                                                    EGP {getDiscountedTotal(reservation).toFixed(2)}
                                                </td>
                                                <td className="px-4 py-3 text-sm">
                                                    <span
                                                        className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(
                                                            reservation.status
                                                        )}`}
                                                    >
                                                        {reservation.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3 text-sm text-slate-600">
                                                    <div>
                                                        <p title={t('reservations.table.createdBy')}>{reservation.createdBy?.username || 'N/A'}</p>
                                                        {reservation.status === 'CANCELLED' && reservation.cancelledBy && (
                                                            <p className="text-xs text-red-600" title={t('reservations.actions.cancelledBy', { defaultValue: 'Cancelled By' })}>
                                                                {reservation.cancelledBy.username}
                                                            </p>
                                                        )}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-sm no-print">
                                                    <div className="flex gap-1">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => setSelectedDetail(reservation)}
                                                            className="text-slate-600 hover:text-blue-700 hover:bg-blue-50"
                                                            title={t('reservations.detail.viewDetails', { defaultValue: 'View Details' })}
                                                        >
                                                            <Info className="h-4 w-4" />
                                                        </Button>
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            onClick={() => handleReprint(reservation)}
                                                            className="text-blue-600 hover:text-blue-700 hover:bg-blue-50"
                                                            title={t('reservations.printTicket')}
                                                        >
                                                            <Printer className="h-4 w-4" />
                                                        </Button>
                                                        {reservation.status !== 'CANCELLED' && (
                                                            <Button
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => handleCancelAppointment(reservation.id)}
                                                                className="text-red-600 hover:text-red-700 hover:bg-red-50"
                                                                title={t('reservations.actions.cancel')}
                                                            >
                                                                <XCircle className="h-4 w-4" />
                                                            </Button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* Pagination Controls */}
                            <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-3 border-t border-slate-200 bg-slate-50 gap-3 no-print">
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
                                        disabled={currentPage === 1 || loading}
                                        className="px-2"
                                    >
                                        <ChevronsLeft className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(currentPage - 1)}
                                        disabled={currentPage === 1 || loading}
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
                                                    disabled={loading}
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
                                        disabled={currentPage === totalPages || loading}
                                        className="px-2"
                                    >
                                        <ChevronRight className="h-4 w-4" />
                                    </Button>
                                    <Button
                                        variant="outline"
                                        size="sm"
                                        onClick={() => setCurrentPage(totalPages)}
                                        disabled={currentPage === totalPages || loading}
                                        className="px-2"
                                    >
                                        <ChevronsRight className="h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </>
    );
}
