import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';
import { Settings as SettingsIcon, Upload, X, Check } from 'lucide-react';

export default function GeneralSettings() {
    const [settings, setSettings] = useState<SystemSettings | null>(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const { t } = useTranslation();

    const [formData, setFormData] = useState({
        systemName: '',
        paperSize: 'A6',
        printLanguage: 'en',
    });

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            setLoading(true);
            const data = await adminService.getSettings();
            setSettings(data);
            setFormData({
                systemName: data.systemName || '',
                paperSize: data.paperSize,
                printLanguage: data.printLanguage,
            });
            setImagePreview(data.headerImageUrl ? `http://localhost:3000${data.headerImageUrl}` : null);
        } catch (error) {
            console.error('Failed to load settings:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setImageFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setImagePreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleRemoveImage = async () => {
        try {
            setSaving(true);
            await adminService.deleteHeaderImage();
            setImageFile(null);
            setImagePreview(null);
            await loadSettings();
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to remove image');
        } finally {
            setSaving(false);
        }
    };

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setSaving(true);

            let headerImageUrl = settings?.headerImageUrl;

            // Upload new image if selected
            if (imageFile) {
                const uploadResult = await adminService.uploadHeaderImage(imageFile);
                headerImageUrl = uploadResult.url;
            }

            // Update settings
            await adminService.updateSettings({
                systemName: formData.systemName,
                paperSize: formData.paperSize,
                printLanguage: formData.printLanguage,
                headerImageUrl,
            });

            alert(t('admin.settings.updated'));
            await loadSettings();
            setImageFile(null);
        } catch (error: any) {
            alert(error.response?.data?.error || 'Failed to save settings');
        } finally {
            setSaving(false);
        }
    };

    if (loading) {
        return <div className="text-center py-12">{t('common.loading')}</div>;
    }

    return (
        <form onSubmit={handleSave} className="space-y-8 max-w-2xl">
            {/* System Name */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                    {t('admin.settings.systemName', { defaultValue: 'System Name' })}
                </label>
                <input
                    type="text"
                    value={formData.systemName}
                    onChange={(e) => setFormData({ ...formData, systemName: e.target.value })}
                    placeholder={t('app.hospitalName', { defaultValue: 'Default Hospital Name' })}
                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
                <p className="text-xs text-slate-500 mt-1">
                    {t('admin.settings.systemNameHelper', { defaultValue: 'Leave blank to use the default system translations.' })}
                </p>
            </div>

            {/* Paper Size */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                    {t('admin.settings.paperSize')}
                </label>
                <div className="flex gap-4">
                    {['A4', 'A5', 'A6'].map((size) => (
                        <label
                            key={size}
                            className={`flex items-center justify-center px-6 py-3 border-2 rounded-lg cursor-pointer transition-all ${formData.paperSize === size
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-slate-300 hover:border-slate-400'
                                }`}
                        >
                            <input
                                type="radio"
                                name="paperSize"
                                value={size}
                                checked={formData.paperSize === size}
                                onChange={(e) => setFormData({ ...formData, paperSize: e.target.value })}
                                className="sr-only"
                            />
                            <span className="font-medium">{size}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Header Image */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                    {t('admin.settings.headerImage')}
                </label>
                {imagePreview ? (
                    <div className="relative inline-block">
                        <img
                            src={imagePreview}
                            alt="Header preview"
                            className="max-w-md max-h-48 border border-slate-300 rounded-lg"
                        />
                        <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={handleRemoveImage}
                            disabled={saving}
                            className="absolute top-2 right-2 bg-white/90 hover:bg-white"
                        >
                            <X className="h-4 w-4 text-red-600" />
                        </Button>
                    </div>
                ) : (
                    <div className="flex items-center gap-4">
                        <label className="cursor-pointer">
                            <div className="flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors">
                                <Upload className="h-4 w-4" />
                                <span>{t('admin.settings.upload')}</span>
                            </div>
                            <input
                                type="file"
                                accept="image/*"
                                onChange={handleImageChange}
                                className="sr-only"
                            />
                        </label>
                    </div>
                )}
            </div>

            {/* Print Language */}
            <div>
                <label className="block text-sm font-medium text-slate-700 mb-3">
                    {t('admin.settings.printLanguage')}
                </label>
                <div className="flex gap-4">
                    {[
                        { value: 'en', label: 'English' },
                        { value: 'ar', label: 'العربية' },
                    ].map((lang) => (
                        <label
                            key={lang.value}
                            className={`flex items-center justify-center px-6 py-3 border-2 rounded-lg cursor-pointer transition-all ${formData.printLanguage === lang.value
                                ? 'border-blue-500 bg-blue-50 text-blue-700'
                                : 'border-slate-300 hover:border-slate-400'
                                }`}
                        >
                            <input
                                type="radio"
                                name="printLanguage"
                                value={lang.value}
                                checked={formData.printLanguage === lang.value}
                                onChange={(e) => setFormData({ ...formData, printLanguage: e.target.value })}
                                className="sr-only"
                            />
                            <span className="font-medium">{lang.label}</span>
                        </label>
                    ))}
                </div>
            </div>

            {/* Save Button */}
            <div className="flex justify-end pt-4 border-t">
                <Button type="submit" disabled={saving} className="bg-blue-600 hover:bg-blue-700">
                    {saving ? (
                        <>
                            <SettingsIcon className="h-4 w-4 mr-2 animate-spin" />
                            {t('common.saving')}
                        </>
                    ) : (
                        <>
                            <Check className="h-4 w-4 mr-2" />
                            {t('admin.settings.save')}
                        </>
                    )}
                </Button>
            </div>
        </form>
    );
}
