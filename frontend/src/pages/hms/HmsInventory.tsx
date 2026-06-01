import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, Box, Plus, Search, CheckCircle, ArrowRightLeft, Calendar, FileText, Hash } from 'lucide-react';
import { format } from 'date-fns';

const emptyItemForm = {
    name: '',
    category: 'CONSUMABLE',
    unit: 'PIECE',
    costPrice: '',
    sellingPrice: '',
    description: '',
    reorderLevel: '0'
};

const emptyStockForm = {
    batchNumber: '',
    expiryDate: format(new Date(), 'yyyy-MM-dd'),
    quantity: '',
    notes: ''
};

export default function HmsInventory() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');

    // Item creation state
    const [showItemForm, setShowItemForm] = useState(false);
    const [itemForm, setItemForm] = useState(emptyItemForm);

    // Stock addition state
    const [stockingItem, setStockingItem] = useState<any | null>(null);
    const [stockForm, setStockForm] = useState(emptyStockForm);

    const { data: items = [], isLoading } = useQuery({
        queryKey: ['inventory'],
        queryFn: hmsService.getInventoryItems,
    });

    const mutateCreateItem = useMutation({
        mutationFn: (data: any) => hmsService.createInventoryItem(data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] });
            setItemForm(emptyItemForm);
            setShowItemForm(false);
        },
    });

    const mutateAddStock = useMutation({
        mutationFn: ({ id, data }: { id: number; data: any }) => hmsService.addStockToItem(id, data),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['inventory'] });
            setStockForm(emptyStockForm);
            setStockingItem(null);
        },
    });

    const handleCreateItem = () => {
        if (!itemForm.name.trim() || !itemForm.costPrice || !itemForm.sellingPrice) return;
        mutateCreateItem.mutate({
            ...itemForm,
            costPrice: Number(itemForm.costPrice),
            sellingPrice: Number(itemForm.sellingPrice),
            reorderLevel: Number(itemForm.reorderLevel),
        });
    };

    const handleAddStock = () => {
        if (!stockingItem || !stockForm.batchNumber || !stockForm.quantity || !stockForm.expiryDate) return;
        mutateAddStock.mutate({
            id: stockingItem.id,
            data: {
                ...stockForm,
                quantity: Number(stockForm.quantity),
            }
        });
    };

    const filteredItems = items.filter((item: any) =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.category.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const categories = ['MEDICATION', 'SUPPLY', 'CONSUMABLE', 'OTHER'];
    const units = ['BOX', 'PIECE', 'VIAL', 'AMP', 'TABLET', 'BOTTLE', 'PACK', 'TUBE'];

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                    <Box className="h-8 w-8 text-blue-600" />
                    <div>
                        <h1 className="text-2xl font-bold text-slate-800">{t('hms.inventory.title')}</h1>
                        <p className="text-sm text-slate-500">Manage hospital supplies and stock levels</p>
                    </div>
                </div>
                {!showItemForm && !stockingItem && (
                    <Button onClick={() => setShowItemForm(true)} className="gap-2 shadow-sm">
                        <Plus className="h-4 w-4" />
                        {t('hms.inventory.addNew')}
                    </Button>
                )}
            </div>

            {/* Create Item Section */}
            {showItemForm && (
                <Card className="border-2 border-blue-200 animate-in fade-in slide-in-from-top-4 duration-300">
                    <CardHeader className="bg-blue-50/50 border-b">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Plus className="h-5 w-5 text-blue-600" />
                            {t('hms.inventory.newItem')}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 grid sm:grid-cols-3 gap-6">
                        <div className="sm:col-span-2">
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.name')} *</label>
                            <input
                                type="text"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none"
                                value={itemForm.name}
                                onChange={e => setItemForm(f => ({ ...f, name: e.target.value }))}
                                placeholder="e.g. Paracetamol 500mg"
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.category')} *</label>
                            <select
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none bg-white"
                                value={itemForm.category}
                                onChange={e => setItemForm(f => ({ ...f, category: e.target.value }))}
                            >
                                {categories.map(c => <option key={c} value={c}>{t(`hms.inventory.categories.${c}`)}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.unit')} *</label>
                            <select
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none bg-white"
                                value={itemForm.unit}
                                onChange={e => setItemForm(f => ({ ...f, unit: e.target.value }))}
                            >
                                {units.map(u => <option key={u} value={u}>{t(`hms.inventory.units.${u}`)}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.costPrice')} (EGP) *</label>
                            <input
                                type="number"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none"
                                value={itemForm.costPrice}
                                onChange={e => setItemForm(f => ({ ...f, costPrice: e.target.value }))}
                            />
                        </div>
                        <div>
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.sellingPrice')} (EGP) *</label>
                            <input
                                type="number"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none"
                                value={itemForm.sellingPrice}
                                onChange={e => setItemForm(f => ({ ...f, sellingPrice: e.target.value }))}
                            />
                        </div>
                        <div className="sm:col-span-3">
                            <label className="text-sm font-semibold mb-1.5 block">{t('hms.inventory.description')}</label>
                            <textarea
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-blue-300 outline-none resize-none"
                                rows={2}
                                value={itemForm.description}
                                onChange={e => setItemForm(f => ({ ...f, description: e.target.value }))}
                            />
                        </div>
                        <div className="sm:col-span-3 flex justify-end gap-3 mt-2">
                            <Button variant="outline" onClick={() => setShowItemForm(false)}>{t('common.cancel')}</Button>
                            <Button onClick={handleCreateItem} disabled={mutateCreateItem.isPending} className="gap-2 px-6">
                                {mutateCreateItem.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                {t('common.save')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Add Stock Section */}
            {stockingItem && (
                <Card className="border-2 border-emerald-200 animate-in fade-in slide-in-from-top-4 duration-300">
                    <CardHeader className="bg-emerald-50/50 border-b">
                        <CardTitle className="text-lg flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <Plus className="h-5 w-5 text-emerald-600" />
                                <span>{t('hms.inventory.addStock')} - <span className="text-emerald-700">{stockingItem.name}</span></span>
                            </div>
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 grid sm:grid-cols-4 gap-6">
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                                <Hash className="h-3 w-3" /> {t('hms.inventory.batchNumber')} *
                            </label>
                            <input
                                type="text"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-emerald-300 outline-none"
                                value={stockForm.batchNumber}
                                onChange={e => setStockForm(f => ({ ...f, batchNumber: e.target.value }))}
                                placeholder="BATCH-123"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                                <ArrowRightLeft className="h-3 w-3" /> {t('hms.inventory.quantity')} *
                            </label>
                            <input
                                type="number"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-emerald-300 outline-none"
                                value={stockForm.quantity}
                                onChange={e => setStockForm(f => ({ ...f, quantity: e.target.value }))}
                                placeholder="0"
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                                <Calendar className="h-3 w-3" /> {t('hms.inventory.expiryDate')} *
                            </label>
                            <input
                                type="date"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-emerald-300 outline-none"
                                value={stockForm.expiryDate}
                                onChange={e => setStockForm(f => ({ ...f, expiryDate: e.target.value }))}
                            />
                        </div>
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-slate-500 uppercase flex items-center gap-1">
                                <FileText className="h-3 w-3" /> {t('hms.inventory.notes')}
                            </label>
                            <input
                                type="text"
                                className="w-full border p-2.5 rounded-lg border-slate-200 focus:ring-2 focus:ring-emerald-300 outline-none"
                                value={stockForm.notes}
                                onChange={e => setStockForm(f => ({ ...f, notes: e.target.value }))}
                            />
                        </div>
                        <div className="sm:col-span-4 flex justify-end gap-3 mt-2">
                            <Button variant="outline" onClick={() => setStockingItem(null)}>{t('common.cancel')}</Button>
                            <Button onClick={handleAddStock} disabled={mutateAddStock.isPending} className="bg-emerald-600 hover:bg-emerald-700 gap-2 px-6">
                                {mutateAddStock.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <CheckCircle className="h-4 w-4" />}
                                {t('hms.inventory.addStock')}
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Filters and List */}
            <Card className="shadow-sm">
                <CardHeader className="pb-4 pt-6 px-6 flex flex-row items-center justify-between border-b bg-slate-50/50">
                    <CardTitle className="text-lg">Items List</CardTitle>
                    <div className="relative w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search items..."
                            className="w-full pl-10 pr-4 py-2 text-sm border rounded-full focus:ring-2 focus:ring-blue-300 outline-none bg-white transition-all shadow-sm"
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                        />
                    </div>
                </CardHeader>
                <CardContent className="p-0">
                    {isLoading ? (
                        <div className="flex justify-center p-12">
                            <Loader2 className="h-10 w-10 animate-spin text-blue-500" />
                        </div>
                    ) : filteredItems.length === 0 ? (
                        <div className="text-center py-20 text-slate-400">
                            <Box className="h-14 w-14 mx-auto mb-4 opacity-20" />
                            <p className="text-lg font-medium">{searchTerm ? 'No items match your search' : 'No inventory items found'}</p>
                            <Button variant="link" onClick={() => setShowItemForm(true)} className="text-blue-600 mt-2">Create your first item</Button>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="border-b bg-slate-50/80">
                                        <th className="px-6 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">{t('hms.inventory.name')}</th>
                                        <th className="px-6 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">{t('hms.inventory.category')}</th>
                                        <th className="px-6 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">{t('hms.inventory.stockLevel')}</th>
                                        <th className="px-6 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">{t('hms.inventory.costPrice')}</th>
                                        <th className="px-6 py-4 text-left font-semibold text-slate-600 whitespace-nowrap">{t('hms.inventory.sellingPrice')}</th>
                                        <th className="px-6 py-4 text-right font-semibold text-slate-600 whitespace-nowrap">{t('common.actions')}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredItems.map((item: any) => (
                                        <tr key={item.id} className="border-b hover:bg-blue-50/30 transition-colors group">
                                            <td className="px-6 py-4">
                                                <div className="font-bold text-slate-800">{item.name}</div>
                                                <div className="text-xs text-slate-500 italic truncate max-w-[200px]">{item.description || 'No description'}</div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-200">
                                                    {t(`hms.inventory.categories.${item.category}`)}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={cn(
                                                        "font-mono font-bold text-base px-2 py-0.5 rounded-md",
                                                        item.totalStock <= item.reorderLevel ? "bg-red-50 text-red-600 border border-red-100" : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                                                    )}>
                                                        {item.totalStock}
                                                    </span>
                                                    <span className="text-xs text-slate-500 uppercase">{t(`hms.inventory.units.${item.unit}`)}s</span>
                                                </div>
                                                {item.totalStock <= item.reorderLevel && (
                                                    <div className="text-[10px] text-red-500 font-bold mt-1 uppercase animate-pulse">Low Stock</div>
                                                )}
                                            </td>
                                            <td className="px-6 py-4 font-medium text-slate-600">{Number(item.costPrice).toLocaleString()} EGP</td>
                                            <td className="px-6 py-4 font-bold text-blue-700">{Number(item.sellingPrice).toLocaleString()} EGP</td>
                                            <td className="px-6 py-4 text-right">
                                                <Button
                                                    size="sm"
                                                    className="bg-emerald-50 text-emerald-600 hover:bg-emerald-600 hover:text-white border border-emerald-200 gap-1 transition-all"
                                                    onClick={() => {
                                                        setStockingItem(item);
                                                        setShowItemForm(false);
                                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                                    }}
                                                >
                                                    <Plus className="h-3.5 w-3.5" />
                                                    {t('hms.inventory.addStock')}
                                                </Button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
}

function cn(...classes: any[]) {
    return classes.filter(Boolean).join(' ');
}
