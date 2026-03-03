import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import adminService from '@/services/adminService';
import type { Schedule, ScheduleInput } from '@/services/adminService';
import { Calendar, Plus, Pencil, Trash2, X } from 'lucide-react';

interface DoctorScheduleModalProps {
    doctorId: number;
    doctorName: string;
    onClose: () => void;
}

export default function DoctorScheduleModal({ doctorId, doctorName, onClose }: DoctorScheduleModalProps) {
    const [schedules, setSchedules] = useState<Schedule[]>([]);
    const [loading, setLoading] = useState(true);
    const [showForm, setShowForm] = useState(false);
    const [editingSchedule, setEditingSchedule] = useState<Schedule | null>(null);
    const { t } = useTranslation();

    // Form state
    const [formData, setFormData] = useState({
        dayOfWeek: 0,
        startTime: '09:00',
        endTime: '17:00',
    });

    const loadSchedules = async () => {
        try {
            setLoading(true);
            const data = await adminService.getDoctorSchedules(doctorId);
            setSchedules(data);
        } catch (error) {
            console.error('Failed to load schedules:', error);
        } finally {
            setLoading(false);
        }
    };

    useState(() => {
        loadSchedules();
    });

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const scheduleData: ScheduleInput = {
                doctorId,
                dayOfWeek: Number(formData.dayOfWeek),
                startTime: formData.startTime,
                endTime: formData.endTime,
            };

            if (editingSchedule) {
                await adminService.updateSchedule(editingSchedule.id, scheduleData);
            } else {
                await adminService.createSchedule(scheduleData);
            }

            setShowForm(false);
            setEditingSchedule(null);
            setFormData({ dayOfWeek: 0, startTime: '09:00', endTime: '17:00' });
            loadSchedules();
        } catch (error: any) {
            alert(error.response?.data?.error || t('common.error.save'));
        }
    };

    const handleEdit = (schedule: Schedule) => {
        setEditingSchedule(schedule);
        // Extract time from DateTime string (format: "1970-01-01T14:00:00.000Z")
        const startTime = new Date(schedule.startTime);
        const endTime = new Date(schedule.endTime);
        setFormData({
            dayOfWeek: schedule.dayOfWeek,
            startTime: `${String(startTime.getUTCHours()).padStart(2, '0')}:${String(startTime.getUTCMinutes()).padStart(2, '0')}`,
            endTime: `${String(endTime.getUTCHours()).padStart(2, '0')}:${String(endTime.getUTCMinutes()).padStart(2, '0')}`,
        });
        setShowForm(true);
    };

    const handleDelete = async (id: number) => {
        if (!confirm(t('admin.schedules.confirmDelete'))) return;
        try {
            await adminService.deleteSchedule(id);
            loadSchedules();
        } catch (error: any) {
            alert(error.response?.data?.error || t('common.error.delete'));
        }
    };



    const dayNames = [
        t('admin.schedules.days.0'),
        t('admin.schedules.days.1'),
        t('admin.schedules.days.2'),
        t('admin.schedules.days.3'),
        t('admin.schedules.days.4'),
        t('admin.schedules.days.5'),
        t('admin.schedules.days.6'),
    ];

    return (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-slate-900">
                        {t('admin.schedules.title')} - {doctorName}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={onClose}>
                        <X className="h-5 w-5" />
                    </Button>
                </div>

                {/* Existing Schedules */}
                <div className="mb-6">
                    <h3 className="font-semibold text-slate-700 mb-3">{t('admin.schedules.existing')}</h3>
                    {loading ? (
                        <p className="text-slate-500">{t('common.loading')}</p>
                    ) : schedules.length === 0 ? (
                        <p className="text-slate-500 text-sm">{t('admin.schedules.noSchedules')}</p>
                    ) : (
                        <div className="space-y-2">
                            {schedules.map((schedule) => (
                                <div
                                    key={schedule.id}
                                    className="flex items-center justify-between p-3 border border-slate-200 rounded-lg hover:bg-slate-50"
                                >
                                    <div className="flex items-center gap-3">
                                        <Calendar className="h-5 w-5 text-blue-600" />
                                        <div>
                                            <p className="font-medium text-slate-900">
                                                {dayNames[schedule.dayOfWeek]}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="flex gap-2">
                                        <Button variant="ghost" size="sm" onClick={() => handleEdit(schedule)}>
                                            <Pencil className="h-4 w-4 text-blue-600" />
                                        </Button>
                                        <Button variant="ghost" size="sm" onClick={() => handleDelete(schedule.id)}>
                                            <Trash2 className="h-4 w-4 text-red-600" />
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Add/Edit Form */}
                {!showForm ? (
                    <Button
                        onClick={() => {
                            setEditingSchedule(null);
                            setFormData({ dayOfWeek: 0, startTime: '09:00', endTime: '17:00' });
                            setShowForm(true);
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700"
                    >
                        <Plus className="h-4 w-4 mr-2" />
                        {t('admin.schedules.addNew')}
                    </Button>
                ) : (
                    <form onSubmit={handleSubmit} className="border-t pt-4">
                        <h3 className="font-semibold text-slate-700 mb-3">
                            {editingSchedule ? t('admin.schedules.edit') : t('admin.schedules.addNew')}
                        </h3>
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">
                                    {t('admin.schedules.day')}
                                </label>
                                <select
                                    required
                                    value={formData.dayOfWeek}
                                    onChange={(e) => setFormData({ ...formData, dayOfWeek: Number(e.target.value) })}
                                    className="w-full px-3 py-2 border rounded-md"
                                >
                                    {dayNames.map((day, index) => (
                                        <option key={index} value={index}>
                                            {day}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 mt-4">
                            <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                                {t('admin.schedules.cancel')}
                            </Button>
                            <Button type="submit" className="bg-blue-600 hover:bg-blue-700">
                                {t('admin.schedules.save')}
                            </Button>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}
