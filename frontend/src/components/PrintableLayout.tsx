import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';

interface PrintableLayoutProps {
    title: React.ReactNode;
    subtitle?: React.ReactNode;
    printedBy?: string;
    showInUI?: boolean;
    children: React.ReactNode;
}

export default function PrintableLayout({ title, subtitle, printedBy, showInUI, children }: PrintableLayoutProps) {
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    useEffect(() => {
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    const printLang = settings?.printLanguage || i18n.language;
    const isRtl = printLang === 'ar';
    const dir = isRtl ? 'rtl' : 'ltr';

    return (
        <div dir={dir} className={`${showInUI ? 'block bg-white shadow-2xl rounded-2xl p-10 max-w-5xl mx-auto border' : 'block printable-content w-full'} print:m-0 print:p-0 print:bg-white print:text-black print:font-sans relative ${showInUI ? 'min-h-screen' : ''} print:min-h-0`}>
            
            <style>
                {`
                @media print { 
                    @page { 
                        size: A4 portrait; 
                        margin: 10mm 10mm 15mm 10mm;
                    }
                    body { 
                        -webkit-print-color-adjust: exact !important; 
                        print-color-adjust: exact !important; 
                        background-color: white !important;
                        counter-reset: page;
                    }
                    .printable-content.block {
                        position: absolute;
                        left: 0;
                        top: 0;
                        width: 100%;
                    }
                    .print-table {
                        width: 100%;
                        border-collapse: collapse;
                        display: table !important;
                    }
                    .print-table > thead { display: table-header-group !important; }
                    .print-table > tfoot { display: table-footer-group !important; position: fixed !important; bottom: 0 !important; left: 0 !important; right: 0 !important; background-color: white !important; padding: 0 10mm !important; }
                    .print-table > tbody { display: table-row-group !important; }
                    .print-table > tbody > tr { display: table-row !important; page-break-inside: auto; }
                    .print-table > tbody > tr > td { display: table-cell !important; }
                    
                    /* Hide elements that shouldn't appear in print (if they're inside the layout) */
                    ${showInUI ? '' : '.print-table .block-mode-only { display: none !important; }'}
                    
                    /* CSS page numbering injected into footer */
                    .page-number::after {
                        counter-increment: page;
                        content: counter(page);
                    }
                }
                `}
            </style>

            <table className={`w-full ${showInUI ? 'print-table' : 'block print-table'}`}>
                <thead className={showInUI ? 'print:table-header-group' : 'hidden print:table-header-group'}>
                    <tr className={showInUI ? '' : 'block'}>
                        <td className={showInUI ? '' : 'block w-full'}>
                            {/* Header */}
                            <div className="border-b-4 border-slate-900 pb-6 mb-8 mt-2 flex justify-between items-center" style={{ pageBreakInside: 'avoid' }}>
                                {/* Left/Start: Logo */}
                                <div className="w-1/3 flex justify-start">
                                    {settings?.headerImageUrl ? (
                                        <img
                                            src={`http://localhost:3000${settings?.headerImageUrl || ''}`}
                                            alt="Hospital Logo"
                                            className="h-16 object-contain"
                                        />
                                    ) : (
                                        <div className="w-16 h-16 bg-slate-900 rounded-xl flex items-center justify-center text-white font-black text-2xl shadow-lg print:shadow-none">
                                            H
                                        </div>
                                    )}
                                </div>
                                
                                {/* Center: Report Title */}
                                <div className="w-1/3 text-center">
                                    <h2 className="text-xl font-bold text-blue-700 uppercase tracking-wide">{title}</h2>
                                    {subtitle && <p className="text-xs text-slate-500 mt-1">{subtitle}</p>}
                                </div>

                                {/* Right/End: System Name */}
                                <div className="w-1/3 flex flex-col justify-end text-end items-end">
                                    <h1 className="text-xl font-black uppercase tracking-tighter text-slate-900 leading-tight">
                                        {settings?.systemName || t('app.hospitalName', { lng: printLang, defaultValue: 'CARE PLUS' })}
                                    </h1>
                                    <p className="text-[10px] uppercase font-bold tracking-[0.2em] text-slate-500">Advanced Management</p>
                                </div>
                            </div>
                        </td>
                    </tr>
                </thead>

                <tbody className={showInUI ? '' : 'block w-full print:table-row-group'}>
                    <tr className={showInUI ? '' : 'block w-full print:table-row'}>
                        <td className={`align-top ${showInUI ? '' : 'block w-full print:table-cell'}`}>
                            {/* Main Content */}
                            <div className={showInUI ? "min-h-[500px]" : "w-full"}>
                                {children}
                            </div>
                        </td>
                    </tr>
                </tbody>

                <tfoot className={showInUI ? 'print:table-footer-group' : 'hidden print:table-footer-group'}>
                    <tr className={showInUI ? '' : 'block w-full'}>
                        <td className={showInUI ? '' : 'block w-full'}>
                            <div className="h-12 border-transparent block-mode-only"></div> {/* Spacer to prevent overlap constraint */}
                            {/* Footer */}
                            <div className="mt-8 pt-4 border-t-2 border-slate-300 flex justify-between items-center text-xs text-slate-500 font-medium" style={{ pageBreakInside: 'avoid' }}>
                                <div>
                                    {t('hms.reports.printable.common.datePrinted', { lng: printLang, defaultValue: 'Date' })}: {new Date().toLocaleDateString(printLang === 'ar' ? 'ar-EG' : 'en-US')} {new Date().toLocaleTimeString(printLang === 'ar' ? 'ar-EG' : 'en-US')}
                                </div>
                                <div>
                                    <span className="page-number font-bold text-slate-700">{t('reports.page', { lng: printLang, defaultValue: 'Page ' })} </span>
                                </div>
                                <div>
                                    {t('hms.reports.printable.common.printedBy', { lng: printLang, defaultValue: 'Printed by' })}: {printedBy || 'Administrator'}
                                </div>
                            </div>
                        </td>
                    </tr>
                </tfoot>
            </table>
        </div>
    );
}
