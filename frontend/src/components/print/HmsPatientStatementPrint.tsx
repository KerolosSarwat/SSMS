import { useTranslation } from 'react-i18next';
import PrintableLayout from '../PrintableLayout';

interface Props {
    admission: any;
    groupedCharges: any[];
    showInUI?: boolean;
}

export default function HmsPatientStatementPrint({ admission, groupedCharges, showInUI }: Props) {
    const { t, i18n } = useTranslation();
    
    if (!admission) return null;

    // Filter Groupings
    const inventory = groupedCharges.filter(c => c.category === 'CONSUMABLE' || c.category === 'INVENTORY' || !!c.inventoryItemId || (c.description || '').toLowerCase().match(/syring|سرنجة/));
    const services = groupedCharges.filter(c => !inventory.includes(c));

    // Inject Base Accommodation if WARD/NURSERY and no cron has run yet
    if ((admission.admissionType === 'WARD' || admission.admissionType === 'NURSERY') && admission.nightlyRate) {
        if (!services.some(c => c.category === 'ACCOMMODATION' || c.description.toLowerCase().includes('accommodation') || c.description.toLowerCase().includes('ward'))) {
            services.unshift({
                category: 'ACCOMMODATION',
                description: `Room Accommodation (${admission.bed?.roomNumber || 'Ward'})`,
                quantity: 0,
                unitAmount: admission.nightlyRate,
                totalAmount: 0 // Shown as 0 until billed by cron
            });
        }
    }

    // Inject Surgery Package if SURGERY
    if (admission.admissionType === 'SURGERY' && admission.surgeryPackage) {
        services.unshift({
            category: 'SERVICE',
            description: `Surgery Package: ${admission.surgeryPackage.name}`,
            quantity: 1,
            unitAmount: admission.basePackagePrice || admission.surgeryPackage.price || 0,
            totalAmount: admission.basePackagePrice || admission.surgeryPackage.price || 0
        });
        
        // Inject External Consumables if present for Surgery
        if (admission.consumablesAmount && Number(admission.consumablesAmount) > 0) {
            inventory.unshift({
                category: 'CONSUMABLE',
                description: 'Surgical Consumables (Base)',
                quantity: 1,
                unitAmount: admission.consumablesAmount,
                totalAmount: admission.consumablesAmount
            });
        }
        
        // Inject Surgeon Fee Actual if present (legacy / standalone)
        if (admission.surgeonFeeActual && Number(admission.surgeonFeeActual) > 0 && !admission.surgeryPackage) {
            services.unshift({
                category: 'SERVICE',
                description: 'Primary Surgeon Fee',
                quantity: 1,
                unitAmount: admission.surgeonFeeActual,
                totalAmount: admission.surgeonFeeActual
            });
        }
    }

    return (
        <PrintableLayout title={t('hms.reports.printable.statement.title')} showInUI={showInUI}>
            
            {/* Patient Header Box */}
            <div className="bg-slate-100 p-6 rounded-lg border border-slate-200 mb-6 flex justify-between items-center page-break-after-avoid">
                <div>
                    <p className="text-xs uppercase font-bold text-slate-400 tracking-wider mb-1">{t('hms.reports.printable.statement.patientInfo')}</p>
                    <h2 className="text-2xl font-bold text-slate-900">{admission.patient?.firstName} {admission.patient?.lastName}</h2>
                    <p className="text-slate-600 font-mono text-sm mt-1">{t('hms.reports.printable.statement.admissionInfo')} #{admission.admissionNumber}</p>
                </div>
                <div className="text-right">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                        <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.admissionDate', { defaultValue: 'Admission Date' })}</span>
                        <span className="font-bold text-sm text-slate-800">{new Date(admission.admittedAt).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-US')}</span>
                        
                        <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.admissionType', { defaultValue: 'Admission Type' })}</span>
                        <span className="font-bold text-sm text-slate-800">{admission.admissionType}</span>
                        
                        {admission.dischargedAt && (
                            <>
                                <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.dischargeDate', { defaultValue: 'Discharge Date' })}</span>
                                <span className="font-bold text-sm text-slate-800">{new Date(admission.dischargedAt).toLocaleDateString(i18n.language === 'ar' ? 'ar-EG' : 'en-US')}</span>
                            </>
                        )}
                    </div>
                </div>
            </div>

            {/* Financial Sections */}
            <div className="space-y-8">
                {/* 1. Services & Accommodation */}
                {services.length > 0 && (
                    <section>
                        <h3 className="font-bold text-slate-800 pb-2 mb-2 text-sm uppercase tracking-widest">{t('hms.reports.printable.statement.services', { defaultValue: 'Services & Accommodations' })}</h3>
                        <table className="w-full text-sm text-left mb-6 border-collapse">
                            <thead>
                                <tr className="border-b-2 border-slate-800 text-slate-800 font-bold uppercase text-[10px] tracking-wider">
                                    <th className="py-3 px-2">{t('hms.reports.profit.table.name') || 'Description'}</th>
                                    <th className="py-3 px-2 text-center w-24">{t('hms.reports.detailed.count') || 'Qty'}</th>
                                    <th className="py-3 px-2 text-right w-32">{t('hms.reports.profit.table.basePrice') || 'Rate'}</th>
                                    <th className="py-3 px-2 text-right w-40">{t('hms.reports.cashFlow.table.amount') || 'Total'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {services.map((c, i) => (
                                    <tr key={i} className={`border-b border-slate-200 ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                                        <td className="py-3 px-2 font-medium">{c.description}</td>
                                        <td className="py-3 px-2 text-center font-bold">{c.quantity}</td>
                                        <td className="py-3 px-2 text-right">{Number(c.unitAmount).toLocaleString()} {t('currency.egp')}</td>
                                        <td className="py-3 px-2 text-right font-bold">{Number(c.totalAmount).toLocaleString()} {t('currency.egp')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}

                {/* 2. Pharmacy & Inventory */}
                {inventory.length > 0 && (
                    <section>
                        <h3 className="font-bold text-slate-800 pb-2 mb-2 text-sm uppercase tracking-widest">{t('hms.reports.printable.statement.pharmacy', { defaultValue: 'Pharmacy & Inventory' })}</h3>
                        <table className="w-full text-sm text-left mb-6 border-collapse">
                            <thead>
                                <tr className="border-b-2 border-slate-800 text-slate-800 font-bold uppercase text-[10px] tracking-wider">
                                    <th className="py-3 px-2">{t('hms.reports.printable.audit.item') || 'Item'}</th>
                                    <th className="py-3 px-2 text-center w-24">{t('hms.reports.printable.audit.quantity') || 'Qty'}</th>
                                    <th className="py-3 px-2 text-right w-32">{t('hms.reports.printable.audit.price') || 'Price'}</th>
                                    <th className="py-3 px-2 text-right w-40">{t('hms.reports.printable.audit.total') || 'Total'}</th>
                                </tr>
                            </thead>
                            <tbody>
                                {inventory.map((c, i) => (
                                    <tr key={i} className={`border-b border-slate-200 ${i % 2 === 0 ? '' : 'bg-slate-50/50'}`}>
                                        <td className="py-3 px-2 font-medium">{c.description}</td>
                                        <td className="py-3 px-2 text-center font-bold">{c.quantity}</td>
                                        <td className="py-3 px-2 text-right">{Number(c.unitAmount).toLocaleString()} {t('currency.egp')}</td>
                                        <td className="py-3 px-2 text-right font-bold">{Number(c.totalAmount).toLocaleString()} {t('currency.egp')}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </section>
                )}
            </div>

            {/* Financial Totals Summary */}
            <div className="mt-12 flex justify-end" style={{ pageBreakInside: 'avoid' }}>
                <div className="text-right">
                    <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                        <span className="text-slate-500 font-bold uppercase text-[10px]">{t('hms.reports.printable.statement.totalBilled')}</span>
                        <span className="font-bold">{(Number(admission.totalAmount) || 0).toLocaleString()} {t('currency.egp')}</span>

                        {Number(admission.totalPaid) > 0 && (
                            <>
                                <span className="text-emerald-600 font-bold uppercase text-[10px]">{t('hms.reports.printable.statement.totalPaid')}</span>
                                <span className="font-bold text-emerald-600">{(Number(admission.totalPaid) || 0).toLocaleString()} {t('currency.egp')}</span>
                            </>
                        )}
                        
                        <span className="text-blue-600 font-bold uppercase text-[10px] pt-1">{t('hms.reports.printable.statement.balance')}</span>
                        <span className="text-blue-600 font-black text-lg border-t pt-1">{(Number(Number(admission.totalAmount || 0) - Number(admission.totalPaid || 0)) || 0).toLocaleString()} {t('currency.egp')}</span>
                    </div>
                </div>
            </div>

            {/* Signatures for Print */}
            <div className="mt-16 grid grid-cols-2 gap-12 text-center" style={{ pageBreakInside: 'avoid' }}>
                <div>
                    <div className="w-full border-b border-slate-300 mb-2 h-10"></div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[8px]">{t('hms.reports.printable.common.authSignature')}</p>
                </div>
                <div>
                    <div className="w-full border-b border-slate-300 mb-2 h-10"></div>
                    <p className="text-slate-400 font-bold uppercase tracking-widest text-[8px]">{t('hms.reports.printable.common.medicalSignature')}</p>
                </div>
            </div>

        </PrintableLayout>
    );
}
