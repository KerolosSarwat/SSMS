import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';

interface PaymentReceiptProps {
    paymentData: {
        id: number;
        amount: number;
        paidAmount: number;
        previousPaidAmount: number;
        thisPayment: number;
        newRemainingBalance: number;
        status: string;
        collectedBy: string;
        collectedAt: string;
        patient: {
            firstName: string;
            lastName: string;
            mRN: string;
            phone?: string;
            externalParty?: { name: string; discountRate: number } | null;
        };
        appointment: {
            reservationNumber: string;
            startTime: string;
            queueNumber?: number | null;
            doctor: { name: string };
            clinic: { name: string };
            services: Array<{ service: { name: string; price: number } }>;
        };
    };
}

export default function PaymentReceipt({ paymentData }: PaymentReceiptProps) {
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    useEffect(() => {
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    // Inject A6 print styles — identical to PrintableTicket
    useEffect(() => {
        const style = document.createElement('style');
        style.innerHTML = `
            @media print {
                @page {
                    size: 105mm 148mm;
                    margin: 0;
                }
                html, body {
                    margin: 0 !important;
                    padding: 0 !important;
                    height: 100% !important;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .printable-ticket-content {
                    position: absolute !important;
                    top: 0 !important;
                    left: 0 !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    width: 105mm !important;
                    height: 140mm !important;
                    max-height: 140mm !important;
                    border: none !important;
                    box-shadow: none !important;
                    overflow: hidden !important;
                    page-break-inside: avoid !important;
                }
            }
        `;
        document.head.appendChild(style);
        return () => { document.head.removeChild(style); };
    }, []);

    if (!paymentData) return null;

    const printLang = settings?.printLanguage || i18n.language;
    const isRtl = printLang === 'ar';
    const dir = isRtl ? 'rtl' : 'ltr';

    const formatDate = (dateString: string) =>
        new Date(dateString).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });

    const formatTime = (dateString: string) =>
        new Date(dateString).toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true,
        });

    // Same colors as PrintableTicket
    const blue = '#1a73a7';
    const green = '#4CAF50';
    const labelStyle: React.CSSProperties = {
        color: blue, fontWeight: 600, fontSize: '10px',
    };
    const valueStyle: React.CSSProperties = {
        fontWeight: 'bold', fontSize: '12px', color: '#1a1a1a',
    };

    const isFullyPaid = paymentData.newRemainingBalance <= 0;
    const paymentDate = paymentData.collectedAt;

    return (
        <div
            dir={dir}
            className="printable-ticket-content"
            style={{
                width: '105mm',
                height: '140mm',
                fontFamily: isRtl
                    ? '"Cairo", "Segoe UI", sans-serif'
                    : '"Segoe UI", Arial, sans-serif',
                background: '#fff',
                border: '1px solid #ddd',
                boxSizing: 'border-box',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
            }}
        >
            {/* ═══ Top accent line ═══ */}
            <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})` }} />

            {/* ═══ Header: Logo LEFT · Hospital name RIGHT ═══ */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '12px 16px 6px',
                gap: '8px',
            }}>
                {/* Logo / icon */}
                <div style={{ flexShrink: 0 }}>
                    {settings?.headerImageUrl ? (
                        <img
                            src={`http://localhost:3000${settings.headerImageUrl}`}
                            alt="Hospital"
                            style={{ height: '44px', objectFit: 'contain' }}
                        />
                    ) : (
                        <svg width="42" height="42" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <rect x="2" y="2" width="38" height="38" rx="8" fill="#e8f5e9" stroke={green} strokeWidth="2" />
                            <path d="M21 10v22M10 21h22" stroke={blue} strokeWidth="3.5" strokeLinecap="round" />
                            <circle cx="21" cy="21" r="6" fill="none" stroke={green} strokeWidth="1.5" />
                        </svg>
                    )}
                </div>

                {/* Hospital name */}
                <div style={{ textAlign: isRtl ? 'left' : 'right', flexGrow: 1 }}>
                    <div style={{
                        fontSize: '14px',
                        fontWeight: 'bold',
                        color: blue,
                        letterSpacing: '0.5px',
                        lineHeight: 1.1,
                    }}>
                        {settings?.systemName || t('app.hospitalName', { lng: printLang, defaultValue: 'HOSPITAL NAME' })}
                    </div>
                </div>
            </div>

            {/* ═══ Title banner ═══ */}
            <div style={{
                background: `linear-gradient(90deg, ${blue}, #2196F3)`,
                color: '#fff',
                textAlign: 'center',
                padding: '5px 0',
                fontSize: '11px',
                fontWeight: 'bold',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                margin: '2px 14px 0',
                borderRadius: '3px',
            }}>
                {t('installments.receipt.title', { lng: printLang, defaultValue: 'Payment Receipt' })}
            </div>

            {/* ═══ Main content ═══ */}
            <div style={{ padding: '12px 18px', flex: 1, display: 'flex', flexDirection: 'column' }}>

                {/* ── Queue Number (Prominent) ── */}
                {paymentData.appointment.queueNumber !== undefined && paymentData.appointment.queueNumber !== null && (
                    <div style={{
                        margin: '8px 0',
                        border: `2px dashed ${blue}`,
                        borderRadius: '6px',
                        padding: '8px',
                        background: '#f8fbfc',
                        textAlign: 'center',
                    }}>
                        <span style={{ ...labelStyle, fontSize: '11px', display: 'block', marginBottom: '2px' }}>
                            {t('booking.ticket.queueNumber', { lng: printLang, defaultValue: 'Queue Number' })}
                        </span>
                        <span style={{ fontSize: '28px', fontWeight: '900', color: blue, lineHeight: 1 }}>
                            {paymentData.appointment.queueNumber}
                        </span>
                    </div>
                )}

                {/* ── Patient Name ── */}
                <div style={{ marginBottom: '6px' }}>
                    <span style={labelStyle}>
                        {t('reservations.table.patient', { lng: printLang })}:
                    </span>
                    <span style={{ ...valueStyle, marginInlineStart: '6px' }}>
                        {paymentData.patient.firstName} {paymentData.patient.lastName}
                    </span>
                </div>

                {/* ── Reservation ID ── */}
                <div style={{ marginBottom: '6px' }}>
                    <span style={labelStyle}>
                        {t('booking.ticket.reservationNumber', { lng: printLang, defaultValue: 'Reservation ID' })}:
                    </span>
                    <span style={{
                        ...valueStyle,
                        marginInlineStart: '6px',
                        fontFamily: 'monospace',
                        letterSpacing: '0.5px',
                    }}>
                        {paymentData.appointment.reservationNumber}
                    </span>
                </div>

                {/* ── Doctor & Clinic ── */}
                <div style={{
                    marginBottom: '8px',
                    paddingBottom: '6px',
                    borderBottom: '1.5px solid #ddd',
                    display: 'flex',
                    justifyContent: 'space-between',
                    flexWrap: 'wrap',
                    gap: '4px',
                }}>
                    <div>
                        <span style={labelStyle}>
                            {t('reservations.table.doctor', { lng: printLang })}:
                        </span>
                        <span style={{ ...valueStyle, marginInlineStart: '6px' }}>
                            {paymentData.appointment.doctor.name}
                        </span>
                    </div>
                    <div>
                        <span style={labelStyle}>
                            {t('reservations.table.clinic', { lng: printLang })}:
                        </span>
                        <span style={{ ...valueStyle, marginInlineStart: '6px' }}>
                            {paymentData.appointment.clinic.name}
                        </span>
                    </div>
                </div>

                {/* ── Payment Details Box ── */}
                <div style={{
                    border: `1.5px solid ${blue}`,
                    borderRadius: '4px',
                    padding: '8px 10px',
                    marginBottom: '10px',
                    fontSize: '11px',
                }}>
                    <div style={{
                        textAlign: 'center',
                        fontSize: '11px',
                        fontWeight: 'bold',
                        color: blue,
                        marginBottom: '4px',
                        letterSpacing: '1px',
                        textTransform: 'uppercase',
                    }}>
                        {t('installments.receipt.paymentDetails', { lng: printLang, defaultValue: 'Payment Details' })}
                    </div>

                    {/* Total Invoice Amount */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ color: '#555', fontWeight: 500 }}>
                            {t('installments.receipt.totalAmount', { lng: printLang, defaultValue: 'Total Invoice Amount' })}:
                        </span>
                        <span style={{ fontWeight: 'bold', color: '#1a1a1a' }}>
                            EGP {Number(paymentData.amount).toFixed(2)}
                        </span>
                    </div>

                    {/* Previously Paid */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ color: '#555', fontWeight: 500 }}>
                            {t('installments.receipt.previouslyPaid', { lng: printLang, defaultValue: 'Previously Paid' })}:
                        </span>
                        <span style={{ fontWeight: 'bold', color: '#1a1a1a' }}>
                            EGP {Number(paymentData.previousPaidAmount).toFixed(2)}
                        </span>
                    </div>

                    {/* This Payment — highlighted */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        background: '#e8f5e9',
                        border: `1px solid ${green}`,
                        borderRadius: '3px',
                        padding: '5px 6px',
                        marginBottom: '4px',
                    }}>
                        <span style={{ color: '#2e7d32', fontWeight: 'bold', fontSize: '12px' }}>
                            {t('installments.receipt.thisPayment', { lng: printLang, defaultValue: 'This Payment' })}:
                        </span>
                        <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#2e7d32' }}>
                            EGP {Number(paymentData.thisPayment).toFixed(2)}
                        </span>
                    </div>

                    {/* Total Paid Now */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ color: '#555', fontWeight: 500 }}>
                            {t('installments.receipt.totalPaidNow', { lng: printLang, defaultValue: 'Total Paid Now' })}:
                        </span>
                        <span style={{ fontWeight: 'bold', color: '#1a1a1a' }}>
                            EGP {Number(paymentData.paidAmount).toFixed(2)}
                        </span>
                    </div>

                    {/* Remaining Balance */}
                    <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        borderTop: '1.5px solid #ddd',
                        paddingTop: '5px',
                    }}>
                        <span style={{
                            fontWeight: 'bold',
                            color: isFullyPaid ? '#2e7d32' : '#c62828',
                            fontSize: '12px',
                        }}>
                            {t('installments.receipt.remainingBalance', { lng: printLang, defaultValue: 'Remaining Balance' })}:
                        </span>
                        {isFullyPaid ? (
                            <span style={{
                                background: '#e8f5e9',
                                border: `1px solid ${green}`,
                                borderRadius: '3px',
                                padding: '1px 8px',
                                fontSize: '10px',
                                fontWeight: 'bold',
                                color: '#2e7d32',
                            }}>
                                ✓ {t('installments.receipt.fullyPaid', { lng: printLang, defaultValue: 'FULLY PAID' })}
                            </span>
                        ) : (
                            <span style={{ fontWeight: 'bold', fontSize: '14px', color: '#c62828' }}>
                                EGP {Number(paymentData.newRemainingBalance).toFixed(2)}
                            </span>
                        )}
                    </div>
                </div>

                {/* ── MRN ── */}
                <div style={{ marginBottom: '6px' }}>
                    <span style={labelStyle}>
                        {t('booking.ticket.mRN', { lng: printLang, defaultValue: 'MRN' })}:
                    </span>
                    <span style={{ ...valueStyle, fontSize: '12px', marginInlineStart: '6px' }}>
                        {paymentData.patient.mRN}
                    </span>
                </div>

                {/* spacer to push footer down */}
                <div style={{ flex: 1 }} />
            </div>

            {/* ═══ Footer: Collected by + Date ═══ */}
            <div style={{
                borderTop: `2px solid ${blue}`,
                padding: '8px 18px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '4px',
            }}>
                <div>
                    <span style={labelStyle}>
                        {t('installments.receipt.collectedBy', { lng: printLang, defaultValue: 'Collected by' })}:
                    </span>
                    <span style={{ ...valueStyle, fontSize: '11px', marginInlineStart: '6px' }}>
                        {paymentData.collectedBy}
                    </span>
                </div>
                <div>
                    <span style={labelStyle}>
                        {t('reservations.table.dateTime', { lng: printLang, defaultValue: 'Timestamp' })}:
                    </span>
                    <span style={{ ...valueStyle, fontSize: '11px', marginInlineStart: '6px' }}>
                        {formatDate(paymentDate)} | {formatTime(paymentDate)}
                    </span>
                </div>
            </div>

            {/* Bottom accent line */}
            <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})` }} />
        </div>
    );
}
