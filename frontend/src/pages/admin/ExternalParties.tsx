import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit2, Trash2, Save, X, Building } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { getExternalParties, createExternalParty, updateExternalParty, deleteExternalParty, type ExternalParty } from '../../services/externalParty.service';

const ExternalParties = () => {
    const { t } = useTranslation();
    const [parties, setParties] = useState<ExternalParty[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingParty, setEditingParty] = useState<ExternalParty | null>(null);
    const [formData, setFormData] = useState<{ name: string; discountRate: string | number }>({ name: '', discountRate: '' });
    const [error, setError] = useState('');

    useEffect(() => {
        fetchParties();
    }, []);

    const fetchParties = async () => {
        try {
            const data = await getExternalParties();
            setParties(data);
        } catch (err) {
            console.error('Failed to fetch parties', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        const submissionData = {
            name: formData.name,
            discountRate: Number(formData.discountRate)
        };

        if (isNaN(submissionData.discountRate) || submissionData.discountRate < 0 || submissionData.discountRate > 100) {
            setError(t('admin.externalParties.invalidDiscount'));
            return;
        }

        try {
            if (editingParty) {
                await updateExternalParty(editingParty.id, submissionData);
            } else {
                await createExternalParty(submissionData);
            }
            fetchParties();
            handleCloseModal();
        } catch (err: any) {
            console.error('Submit error:', err);
            setError(err.response?.data?.error || t('common.error.generic'));
        }
    };

    const handleEdit = (party: ExternalParty) => {
        setEditingParty(party);
        setFormData({ name: party.name, discountRate: party.discountRate });
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm(t('admin.externalParties.deleteConfirm'))) {
            try {
                await deleteExternalParty(id);
                fetchParties();
            } catch (err) {
                console.error('Failed to delete', err);
            }
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingParty(null);
        setFormData({ name: '', discountRate: '' });
        setError('');
    };

    const filteredParties = parties.filter(party =>
        party.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold text-gray-800">{t('admin.externalParties.title')}</h1>
                    <p className="text-gray-500">{t('admin.externalParties.subtitle')}</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                    <Plus size={20} />
                    {t('admin.externalParties.add')}
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
                <div className="p-4 border-b border-gray-100">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                        <input
                            type="text"
                            placeholder={t('admin.externalParties.searchPlaceholder')}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                        />
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50/50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.externalParties.name')}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.externalParties.discountRate')}</th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">{t('admin.externalParties.actions')}</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan={3} className="text-center py-8">{t('common.loading')}</td></tr>
                            ) : filteredParties.length === 0 ? (
                                <tr><td colSpan={3} className="text-center py-8 text-gray-500">{t('admin.externalParties.noParties')}</td></tr>
                            ) : (
                                filteredParties.map((party) => (
                                    <tr key={party.id} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-lg">
                                                    <Building size={20} />
                                                </div>
                                                <span className="font-medium text-gray-900">{party.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                                                {party.discountRate}% {t('admin.externalParties.off')}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right">
                                            <div className="flex items-center justify-end gap-2">
                                                <button
                                                    onClick={() => handleEdit(party)}
                                                    className="p-1 text-gray-400 hover:text-indigo-600 transition-colors"
                                                >
                                                    <Edit2 size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(party.id)}
                                                    className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 animate-in fade-in zoom-in duration-200">
                        <div className="flex justify-between items-center p-6 border-b border-gray-100">
                            <h2 className="text-xl font-bold text-gray-800">
                                {editingParty ? t('admin.externalParties.edit') : t('admin.externalParties.add')}
                            </h2>
                            <button onClick={handleCloseModal} className="text-gray-400 hover:text-gray-600">
                                <X size={24} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            {error && (
                                <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t('admin.externalParties.name')}
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                    placeholder={t('admin.externalParties.placeholderName')}
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    {t('admin.externalParties.discountRateLabel')}
                                </label>
                                <input
                                    type="number"
                                    required
                                    min="0"
                                    max="100"
                                    step="0.01"
                                    value={formData.discountRate}
                                    onChange={(e) => setFormData({ ...formData, discountRate: e.target.value })}
                                    className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
                                />
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
                                >
                                    {t('admin.externalParties.cancel')}
                                </button>
                                <button
                                    type="submit"
                                    className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                                >
                                    <Save size={20} />
                                    {editingParty ? t('admin.externalParties.update') : t('admin.externalParties.create')}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ExternalParties;
