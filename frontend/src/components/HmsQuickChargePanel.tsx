import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import api from '@/lib/api';
import { toast } from 'sonner';
import { hmsService } from '@/services/hmsService';
import { X, Search, Plus, Loader2, Zap, Package, Info } from 'lucide-react';

interface Props {
    admissionId: number | null;
    onClose: () => void;
}

export default function HmsQuickChargePanel({ admissionId, onClose }: Props) {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'inventory' | 'services'>('services');
    const queryClient = useQueryClient();

    // Fetch Inventory Items
    const { data: inventoryItems = [], isLoading: isLoadingInv } = useQuery({
        queryKey: ['inventoryItems'],
        queryFn: hmsService.getInventoryItems,
        enabled: !!admissionId && activeTab === 'inventory'
    });

    // Fetch HMS Services (Labs, Rays, etc.)
    const { data: hmsServices = [], isLoading: isLoadingSvc } = useQuery({
        queryKey: ['hmsServices'],
        queryFn: hmsService.getHmsServices,
        enabled: !!admissionId && activeTab === 'services'
    });

    // Add Charge Mutation
    const addCharge = useMutation({
        mutationFn: async (payload: any) => {
            return api.post(`/hms/admissions/${admissionId}/extra-charges`, payload);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', admissionId] });
            queryClient.refetchQueries({ queryKey: ['hms-admission', admissionId] });
            toast.success("Charge added");
        },
        onError: () => toast.error("Failed to add charge")
    });

    if (!admissionId) return null;

    const filteredItems = activeTab === 'inventory' 
        ? inventoryItems.filter((i: any) => i.name.toLowerCase().includes(searchTerm.toLowerCase()))
        : hmsServices.filter((s: any) => s.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleAdd = (item: any) => {
        const payload: any = {
            description: item.name,
            amount: Number(activeTab === 'inventory' ? item.sellingPrice : item.basePrice),
            quantity: 1,
            category: item.category || 'SERVICE'
        };
        if (activeTab === 'inventory') {
            payload.inventoryItemId = item.id;
            payload.category = 'CONSUMABLE';
        } else {
            payload.hmsServiceId = item.id;
        }
        addCharge.mutate(payload);
    };

    return (
        <>
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-[2px] z-40 transition-opacity" onClick={onClose} />
            <div className="fixed inset-y-0 right-0 w-[420px] bg-white shadow-2xl z-50 flex flex-col border-l border-slate-200 animate-in slide-in-from-right duration-300">
                
                {/* Header */}
                <div className="flex items-center justify-between p-5 border-b border-slate-100 bg-white">
                    <div>
                        <h2 className="text-xl font-black text-slate-800 tracking-tight flex items-center gap-2">
                            <Plus className="h-5 w-5 text-blue-600" />
                            Add Account Charge
                        </h2>
                        <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-1">Admission #{admissionId}</p>
                    </div>
                    <button onClick={onClose} className="p-2 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all">
                        <X className="h-6 w-6" />
                    </button>
                </div>

                {/* Search & Tabs */}
                <div className="p-5 space-y-4 bg-slate-50/50 border-b border-slate-100">
                    <div className="flex bg-white p-1 rounded-xl border-2 border-slate-100 shadow-sm">
                        <button 
                            onClick={() => setActiveTab('services')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'services' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <Zap className="h-3.5 w-3.5" />
                            Services
                        </button>
                        <button 
                            onClick={() => setActiveTab('inventory')}
                            className={`flex-1 flex items-center justify-center gap-2 py-2 text-xs font-black uppercase tracking-widest rounded-lg transition-all ${activeTab === 'inventory' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                        >
                            <Package className="h-3.5 w-3.5" />
                            Inventory
                        </button>
                    </div>

                    <div className="relative">
                        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4.5 w-4.5 text-slate-300" />
                        <input 
                            type="text" 
                            placeholder={activeTab === 'services' ? "Search Tests, Rays, Services..." : "Search Consumables, Meds..."} 
                            className="w-full pl-11 pr-4 py-3 bg-white border-2 border-slate-100 rounded-xl text-sm font-bold text-slate-700 focus:outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 transition-all placeholder:text-slate-300"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>

                {/* Items List */}
                <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
                    {(isLoadingInv || isLoadingSvc) ? (
                        <div className="flex flex-col items-center justify-center h-full opacity-40">
                            <Loader2 className="animate-spin h-10 w-10 text-blue-600 mb-2" />
                            <p className="text-xs font-bold uppercase tracking-widest">Loading Items...</p>
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="flex flex-col items-center justify-center h-full text-slate-300 p-10 text-center">
                            <Search className="h-16 w-16 mb-4 opacity-10" />
                            <p className="font-bold text-slate-400">{t('common.noResults')}</p>
                            <p className="text-xs italic mt-1">Try a different search term or switch tabs.</p>
                        </div>
                    ) : (
                        <div className="space-y-3">
                            {filteredItems.map((item: any) => (
                                <div key={item.id} className="flex items-center justify-between p-4 bg-white border-2 border-slate-50 rounded-2xl hover:border-blue-100 hover:bg-blue-50/20 transition-all group scale-100 active:scale-95 shadow-sm hover:shadow-md">
                                    <div className="flex-1 min-w-0 mr-4">
                                        <div className="font-black text-slate-800 text-sm truncate uppercase tracking-tight">{item.name}</div>
                                        <div className="text-[10px] text-slate-400 font-bold uppercase tracking-widest flex items-center gap-2 mt-1">
                                            <span className="bg-slate-100 px-1.5 py-0.5 rounded text-slate-500 border border-slate-200">{item.category}</span>
                                            {activeTab === 'inventory' && (
                                                item.totalStock > 0 ? (
                                                    <span className="text-emerald-500 font-black italic">Stock: {item.totalStock}</span>
                                                ) : (
                                                    <span className="text-red-400 font-black italic uppercase">Out of Stock</span>
                                                )
                                            )}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-4">
                                        <span className="text-base font-black text-slate-900 whitespace-nowrap">
                                            {Number(activeTab === 'inventory' ? item.sellingPrice : item.basePrice).toLocaleString()} <span className="text-[10px] text-slate-400 ml-0.5">EGP</span>
                                        </span>
                                        <button 
                                            disabled={(activeTab === 'inventory' && item.totalStock <= 0) || addCharge.isPending}
                                            onClick={() => handleAdd(item)}
                                            className="h-10 w-10 flex items-center justify-center rounded-xl bg-blue-600 text-white hover:bg-black transition-all disabled:opacity-30 disabled:grayscale shadow-lg shadow-blue-200 hover:shadow-none"
                                        >
                                            {addCharge.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Plus className="h-5 w-5" />}
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Footer */}
                <div className="p-5 border-t border-slate-100 bg-white">
                    <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-xl border border-blue-100">
                        <Info className="h-4 w-4 text-blue-600 mt-0.5 flex-shrink-0" />
                        <p className="text-[10px] text-blue-700 leading-relaxed font-medium italic">
                            Adding a charge will instantly update the patient's balance and inventory stock where applicable. This action cannot be undone without manual adjustment.
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}
