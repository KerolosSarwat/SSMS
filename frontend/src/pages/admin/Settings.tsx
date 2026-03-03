import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Settings as SettingsIcon, Stethoscope, DollarSign } from 'lucide-react';
import Services from './Services';
import Revenue from './Revenue';
import GeneralSettings from '@/components/admin/GeneralSettings';

export default function Settings() {
    const [activeTab, setActiveTab] = useState('general');
    const { t } = useTranslation();

    const tabs = [
        { id: 'general', label: t('admin.settings.general'), icon: SettingsIcon },
        { id: 'services', label: t('admin.services.title'), icon: Stethoscope },
        { id: 'revenue', label: t('admin.revenue.title'), icon: DollarSign },
    ];

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">{t('admin.settings.title')}</h1>
                    <p className="text-slate-600">{t('admin.settings.subtitle')}</p>
                </div>
            </div>

            <div className="bg-white rounded-lg shadow border border-slate-200 overflow-hidden">
                <div className="border-b border-slate-200">
                    <nav className="flex -mb-px">
                        {tabs.map((tab) => {
                            const Icon = tab.icon;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        group inline-flex items-center px-6 py-4 border-b-2 font-medium text-sm transition-all
                                        ${activeTab === tab.id
                                            ? 'border-blue-500 text-blue-600'
                                            : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                                        }
                                    `}
                                >
                                    <Icon className={`
                                        -ml-0.5 mr-2 h-5 w-5
                                        ${activeTab === tab.id ? 'text-blue-500' : 'text-slate-400 group-hover:text-slate-500'}
                                    `} />
                                    {tab.label}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="p-6">
                    {activeTab === 'general' && <GeneralSettings />}
                    {activeTab === 'services' && <Services />}
                    {activeTab === 'revenue' && <Revenue />}
                </div>
            </div>
        </div>
    );
}
