import { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';
import { useState } from 'react';

export interface HmsReceiptData {
    admissionNumber: string;
    admissionType: 'WARD' | 'SURGERY' | 'NURSERY';
    patientName: string;
    patientPhone: string;
    doctorName?: string;
    packageName?: string;
    roomLabel?: string;
    totalAmount?: number;
    paidAmount: number;
    remainingAmount?: number;
    paymentMethod: string;
    collectedBy: string;
    collectedAt: string; // ISO string
}

interface Props {
    receiptData: HmsReceiptData | null;
    onClose: () => void;
}

export default function HmsAdmissionReceipt({ receiptData, onClose }: Props) {
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);
    const printRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    // Auto-trigger print when receipt data arrives
    useEffect(() => {
        if (receiptData) {
            const timer = setTimeout(() => window.print(), 600);
            return () => clearTimeout(timer);
        }
    }, [receiptData]);

    // A6 print style
    useEffect(() => {
        const style = document.createElement('style');
        style.id = 'hms-receipt-print-style';
        style.innerHTML = `
            @media print {
                @page { size: 105mm 148mm; margin: 0; }
                html, body { 
                    margin: 0 !important; padding: 0 !important; 
                    height: 148mm !important; overflow: hidden !important; 
                    -webkit-print-color-adjust: exact; print-color-adjust: exact; 
                }
                body * {
                    visibility: hidden;
                }
                #hms-receipt-modal, #hms-receipt-modal * {
                    visibility: visible;
                }
                .printable-ticket-content {
                    position: fixed !important; top: 0 !important; left: 0 !important;
                    margin: 0 !important; padding: 0 !important;
                    width: 105mm !important; height: 140mm !important;
                    border: none !important; box-shadow: none !important;
                    overflow: hidden !important;
                    page-break-after: avoid !important;
                }
            }
        `;
        document.head.appendChild(style);
        return () => { document.getElementById('hms-receipt-print-style')?.remove(); };
    }, []);

    if (!receiptData) return null;

    const printLang = settings?.printLanguage || i18n.language;
    const isRtl = printLang === 'ar';
    const dir = isRtl ? 'rtl' : 'ltr';

    const blue = '#1a73a7';
    const green = '#4CAF50';
    const labelStyle: React.CSSProperties = { color: blue, fontWeight: 600, fontSize: '10px' };
    const valueStyle: React.CSSProperties = { fontWeight: 'bold', fontSize: '12px', color: '#1a1a1a', marginInlineStart: '6px' };

    const formatDateTime = (iso: string) => {
        const d = new Date(iso);
        return d.toLocaleString(isRtl ? 'ar-EG' : 'en-US', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit', hour12: true
        });
    };

    const typeLabel = {
        WARD: isRtl ? 'تنويم' : 'Inpatient (Ward)',
        SURGERY: isRtl ? 'عمليات' : 'Surgery (OR)',
        NURSERY: isRtl ? 'حضانة' : 'Neonatal Nursery'
    }[receiptData.admissionType];

    return (
        <>
            {/* Modal overlay (hides on print) */}
            <div
                id="hms-receipt-modal"
                className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 print:bg-transparent"
                onClick={onClose}
            >
                <div onClick={e => e.stopPropagation()} className="flex flex-col items-center gap-4">
                    <div ref={printRef} className="printable-ticket-content shadow-2xl" dir={dir} style={{
                        width: '105mm', height: '140mm',
                        fontFamily: isRtl ? '"Cairo", "Segoe UI", sans-serif' : '"Segoe UI", Arial, sans-serif',
                        background: '#fff', boxSizing: 'border-box', display: 'flex', flexDirection: 'column', overflow: 'hidden'
                    }}>
                        {/* Top accent */}
                        <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})` }} />

                        {/* Header */}
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px 4px', gap: '8px' }}>
                            <div style={{ flexShrink: 0 }}>
                                {settings?.headerImageUrl ? (
                                    <img src={`http://localhost:3000${settings.headerImageUrl}`} alt="Hospital" style={{ height: '40px', objectFit: 'contain' }} />
                                ) : (
                                    <svg width="40" height="40" viewBox="0 0 42 42" fill="none">
                                        <rect x="2" y="2" width="38" height="38" rx="8" fill="#e8f5e9" stroke={green} strokeWidth="2" />
                                        <path d="M21 10v22M10 21h22" stroke={blue} strokeWidth="3.5" strokeLinecap="round" />
                                        <circle cx="21" cy="21" r="6" fill="none" stroke={green} strokeWidth="1.5" />
                                    </svg>
                                )}
                            </div>
                            <div style={{ textAlign: isRtl ? 'left' : 'right', flexGrow: 1 }}>
                                <div style={{ fontSize: '13px', fontWeight: 'bold', color: blue, lineHeight: 1.2 }}>
                                    {settings?.systemName || t('app.hospitalName', { lng: printLang, defaultValue: 'HOSPITAL' })}
                                </div>
                            </div>
                        </div>

                        {/* Title banner */}
                        <div style={{ background: `linear-gradient(90deg, ${blue}, #2196F3)`, color: '#fff', textAlign: 'center', padding: '4px 0', fontSize: '10px', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase', margin: '2px 14px 0', borderRadius: '3px' }}>
                            {isRtl ? 'إيصال القبول' : 'Admission Receipt'}
                        </div>

                        {/* Content */}
                        <div style={{ padding: '10px 18px', flex: 1, display: 'flex', flexDirection: 'column', gap: '5px' }}>

                            {/* Admission Number — prominent */}
                            <div style={{ border: `2px dashed ${blue}`, borderRadius: '6px', padding: '6px 10px', textAlign: 'center', background: '#f8fbfc', marginBottom: '4px' }}>
                                <span style={{ ...labelStyle, fontSize: '10px', display: 'block' }}>{isRtl ? 'رقم الدخول' : 'Admission No.'}</span>
                                <span style={{ fontSize: '18px', fontWeight: '900', color: blue, letterSpacing: '1px' }}>{receiptData.admissionNumber}</span>
                            </div>

                            <div><span style={labelStyle}>{isRtl ? 'المريض:' : 'Patient:'}</span><span style={valueStyle}>{receiptData.patientName}</span></div>
                            <div><span style={labelStyle}>{isRtl ? 'الهاتف:' : 'Phone:'}</span><span style={valueStyle}>{receiptData.patientPhone}</span></div>
                            <div><span style={labelStyle}>{isRtl ? 'النوع:' : 'Type:'}</span><span style={valueStyle}>{typeLabel}</span></div>

                            {receiptData.doctorName && (
                                <div><span style={labelStyle}>{isRtl ? 'الطبيب:' : 'Doctor:'}</span><span style={valueStyle}>{receiptData.doctorName}</span></div>
                            )}
                            {receiptData.packageName && (
                                <div><span style={labelStyle}>{isRtl ? 'الباقة:' : 'Package:'}</span><span style={valueStyle}>{receiptData.packageName}</span></div>
                            )}
                            {receiptData.roomLabel && (
                                <div><span style={labelStyle}>{isRtl ? 'الغرفة:' : 'Room:'}</span><span style={valueStyle}>{receiptData.roomLabel}</span></div>
                            )}

                            {/* Payment box */}
                            <div style={{ border: `1.5px solid ${green}`, borderRadius: '4px', padding: '7px 10px', marginTop: '4px', background: '#f0fff4' }}>
                                {(receiptData.totalAmount !== undefined && receiptData.totalAmount > 0) && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2px' }}>
                                        <span style={{ color: '#555', fontSize: '11px', fontWeight: 'bold' }}>{isRtl ? 'الإجمالي:' : 'Total Amount:'}</span>
                                        <span style={{ fontSize: '12px', fontWeight: 'bold' }}>{Number(receiptData.totalAmount).toFixed(2)}</span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                    <span style={{ color: '#2e7d32', fontWeight: 'bold', fontSize: '11px' }}>{isRtl ? 'المبلغ المدفوع:' : 'Amount Paid:'}</span>
                                    <span style={{ fontWeight: '900', fontSize: '16px', color: '#2e7d32' }}>EGP {Number(receiptData.paidAmount).toFixed(2)}</span>
                                </div>
                                {(receiptData.remainingAmount !== undefined && receiptData.remainingAmount > 0) && (
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '2px', borderTop: '1px dashed #ccc', paddingTop: '2px' }}>
                                        <span style={{ color: '#d32f2f', fontSize: '11px', fontWeight: 'bold' }}>{isRtl ? 'المتبقي:' : 'Remaining:'}</span>
                                        <span style={{ fontSize: '12px', fontWeight: 'bold', color: '#d32f2f' }}>{Number(receiptData.remainingAmount).toFixed(2)}</span>
                                    </div>
                                )}
                            </div>

                            <div style={{ flex: 1 }} />
                        </div>

                        {/* Footer */}
                        <div style={{ borderTop: `2px solid ${blue}`, padding: '6px 18px', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px', fontSize: '10px' }}>
                            <div><span style={labelStyle}>{isRtl ? 'موظف:' : 'By:'}</span><span style={{ ...valueStyle, fontSize: '10px' }}>{receiptData.collectedBy}</span></div>
                            <div><span style={labelStyle}>{isRtl ? 'التاريخ:' : 'Time:'}</span><span style={{ ...valueStyle, fontSize: '10px' }}>{formatDateTime(receiptData.collectedAt)}</span></div>
                        </div>

                        {/* Bottom accent */}
                        <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})` }} />
                    </div>

                    {/* Buttons */}
                    <div className="flex gap-3 print:hidden">
                        <button onClick={() => window.print()} className="px-5 py-2 bg-blue-600 text-white rounded-lg font-semibold shadow hover:bg-blue-700 transition">
                            🖨 {isRtl ? 'طباعة' : 'Print'}
                        </button>
                        <button onClick={onClose} className="px-5 py-2 bg-slate-600 text-white rounded-lg font-semibold shadow hover:bg-slate-700 transition">
                            {isRtl ? 'إغلاق' : 'Close'}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
