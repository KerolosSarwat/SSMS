import { useTranslation } from 'react-i18next';
import PrintableLayout from '../PrintableLayout';

interface Props {
    admission: any;
    groupedCharges: any[];
    showInUI?: boolean;
}

export default function HmsConsumablesAuditPrint({ admission, groupedCharges, showInUI }: Props) {
    const { t } = useTranslation();
    
    if (!admission) return null;

    // Filter STRICTLY for items that came from Inventory.
    const strictStockItems = groupedCharges.filter(c => !!c.inventoryItemId);

    return (
        <PrintableLayout title={t('hms.reports.printable.audit.title')} showInUI={showInUI}>
            
            {/* Header Box */}
            <div className="border border-slate-300 rounded-lg p-6 mb-8 bg-slate-50 flex flex-wrap gap-12 text-sm">
                <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-1">{t('hms.reports.printable.statement.patientInfo')}</p>
                    <p className="font-bold text-lg text-slate-800">{admission.patient?.firstName} {admission.patient?.lastName}</p>
                </div>
                <div>
                    <p className="text-slate-500 font-bold uppercase tracking-wider text-[10px] mb-1">{t('hms.reports.printable.statement.admissionInfo')}</p>
                    <p className="font-bold text-lg text-slate-800">#{admission.admissionNumber}</p>
                    <p className="text-slate-500 text-xs mt-1">
                        {admission.bed ? `${admission.bed.ward} - ${admission.bed.roomNumber}` : t(`hms.admission.${admission.admissionType.toLowerCase()}`)}
                    </p>
                </div>
            </div>

            {/* Audit Table */}
            <div className="space-y-4">
                <table className="w-full text-sm border-collapse border border-slate-300">
                    <thead className="bg-slate-100">
                        <tr className="text-slate-700">
                            <th className="text-left p-3 border border-slate-300 font-bold uppercase tracking-wider text-[10px]">SKU / ID</th>
                            <th className="text-left p-3 border border-slate-300 font-bold uppercase tracking-wider text-[10px]">{t('hms.reports.printable.audit.item')}</th>
                            <th className="text-center p-3 border border-slate-300 font-bold uppercase tracking-wider text-[10px]">{t('hms.reports.printable.audit.quantity')}</th>
                            <th className="text-right p-3 border border-slate-300 font-bold uppercase tracking-wider text-[10px]">{t('hms.reports.printable.audit.price')}</th>
                            <th className="text-right p-3 border border-slate-300 font-bold uppercase tracking-wider text-[10px]">{t('hms.reports.printable.audit.total')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        {strictStockItems.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="p-12 text-center text-slate-400 font-medium italic">
                                    {t('common.noResults')}
                                </td>
                            </tr>
                        ) : (
                            strictStockItems.map((c, i) => (
                                <tr key={i} className="hover:bg-slate-50 border-b border-slate-200">
                                    <td className="p-3 border border-slate-300 text-slate-500 font-mono text-[10px]">{c.inventoryItemId}</td>
                                    <td className="p-3 border border-slate-300 font-bold text-slate-700">{c.description}</td>
                                    <td className="p-3 border border-slate-300 text-center font-black text-slate-900">{c.quantity}</td>
                                    <td className="p-3 border border-slate-300 text-right text-slate-500">EGP {(Number(c.unitAmount) || 0).toLocaleString()}</td>
                                    <td className="p-3 border border-slate-300 text-right font-black text-slate-900">EGP {(Number(c.totalAmount) || 0).toLocaleString()}</td>
                                </tr>
                            ))
                        )}
                    </tbody>
                    {strictStockItems.length > 0 && (
                        <tfoot className="bg-slate-50 font-bold">
                            <tr>
                                <td colSpan={4} className="p-4 border border-slate-300 text-right uppercase tracking-widest text-[10px] text-slate-500">{t('hms.reports.printable.audit.total')}:</td>
                                <td className="p-4 border border-slate-300 text-right text-blue-900 text-lg">
                                    EGP {(strictStockItems.reduce((sum, item) => sum + Number(item.totalAmount), 0) || 0).toLocaleString()}
                                </td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>

        </PrintableLayout>
    );
}
