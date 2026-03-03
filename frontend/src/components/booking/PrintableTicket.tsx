import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import adminService from '@/services/adminService';
import type { SystemSettings } from '@/services/adminService';

interface PrintableTicketProps {
    booking: any;
    isReprint?: boolean;
}

export default function PrintableTicket({ booking, isReprint }: PrintableTicketProps) {
    const { t, i18n } = useTranslation();
    const [settings, setSettings] = useState<SystemSettings | null>(null);

    useEffect(() => {
        adminService.getSettings().then(setSettings).catch(console.error);
    }, []);

    // ── A6 print styles ──────────────────────────────────────────────────────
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
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                .printable-ticket-content {
                    position: fixed !important;
                    top: 0 !important;
                    left: 0 !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    width: 105mm !important;
                    height: 148mm !important;
                    border: none !important;
                    box-shadow: none !important;
                    overflow: hidden !important;
                }
            }
        `;
        document.head.appendChild(style);
        return () => { document.head.removeChild(style); };
    }, []);

    if (!booking) return null;

    const printLang = settings?.printLanguage || i18n.language;
    const isRtl = printLang === 'ar';
    const dir = isRtl ? 'rtl' : 'ltr';

    const formatDate = (d: string) =>
        new Date(d).toLocaleDateString(isRtl ? 'ar-EG' : 'en-US', {
            year: 'numeric', month: 'long', day: 'numeric',
        });
    const formatTime = (d: string) =>
        new Date(d).toLocaleTimeString(isRtl ? 'ar-EG' : 'en-US', {
            hour: '2-digit', minute: '2-digit', hour12: true,
        });

    // ── Totals ───────────────────────────────────────────────────────────────
    const totalPrice = booking.services?.reduce(
        (sum: number, s: any) => sum + Number(s.price), 0
    ) || 0;
    const hasDiscount = !!booking.patient?.externalParty;
    const discountRate = hasDiscount ? Number(booking.patient.externalParty.discountRate) : 0;
    const discountedTotal = hasDiscount ? totalPrice * (1 - discountRate / 100) : totalPrice;
    const paidAmount = booking.invoice ? Number(booking.invoice.paidAmount) : 0;
    const displayTotal = hasDiscount ? discountedTotal : totalPrice;
    const remaining = displayTotal - paidAmount;

    // ── Shared styles ────────────────────────────────────────────────────────
    const blue = '#1a73a7';
    const green = '#4CAF50';
    const labelStyle: React.CSSProperties = { color: blue, fontWeight: 600, fontSize: '9px' };
    const valueStyle: React.CSSProperties = { fontWeight: 'bold', fontSize: '11px', color: '#1a1a1a' };

    // Natural block alignment — RTL direction handles right-align automatically
    const infoRowStyle: React.CSSProperties = {
        alignItems: 'right',
        marginBottom: '5px',
        textAlign: 'right',
    };

    return (
        <div
            dir={dir}
            className="printable-ticket-content"
            style={{
                width: '105mm',
                height: '148mm',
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
            <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})`, flexShrink: 0 }} />

            {/* ═══ Header ═══ */}
            <div style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '8px 14px 5px',
                gap: '8px',
                flexShrink: 0,
            }}>
                {/* In RTL: first child is at inline-start (right), second at inline-end (left) */}
                {/* So for RTL we render: Hospital name first, then icon */}
                {isRtl ? (
                    <>
                        <div style={{ flexGrow: 1 }}>
                            <div style={{
                                fontSize: '13px', fontWeight: 'bold', color: blue,
                                letterSpacing: '0.3px', lineHeight: 1.2,
                            }}>
                                {settings?.systemName || t('app.hospitalName', { lng: printLang, defaultValue: 'HOSPITAL NAME' })}
                            </div>
                        </div>
                        <div style={{ flexShrink: 0 }}>
                            {settings?.headerImageUrl ? (
                                <img
                                    src={`http://localhost:3000${settings.headerImageUrl}`}
                                    alt="Hospital"
                                    style={{ height: '40px', objectFit: 'contain' }}
                                />
                            ) : (
                                <svg width="38" height="38" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="2" y="2" width="38" height="38" rx="8" fill="#e8f5e9" stroke={green} strokeWidth="2" />
                                    <path d="M21 10v22M10 21h22" stroke={blue} strokeWidth="3.5" strokeLinecap="round" />
                                    <circle cx="21" cy="21" r="6" fill="none" stroke={green} strokeWidth="1.5" />
                                </svg>
                            )}
                        </div>
                    </>
                ) : (
                    <>
                        <div style={{ flexShrink: 0 }}>
                            {settings?.headerImageUrl ? (
                                <img
                                    src={`http://localhost:3000${settings.headerImageUrl}`}
                                    alt="Hospital"
                                    style={{ height: '40px', objectFit: 'contain' }}
                                />
                            ) : (
                                <svg width="38" height="38" viewBox="0 0 42 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <rect x="2" y="2" width="38" height="38" rx="8" fill="#e8f5e9" stroke={green} strokeWidth="2" />
                                    <path d="M21 10v22M10 21h22" stroke={blue} strokeWidth="3.5" strokeLinecap="round" />
                                    <circle cx="21" cy="21" r="6" fill="none" stroke={green} strokeWidth="1.5" />
                                </svg>
                            )}
                        </div>
                        <div style={{ flexGrow: 1, alignItems: 'right', textAlign: 'right' }}>
                            <div style={{
                                alignItems: 'right',
                                fontSize: '13px', fontWeight: 'bold', color: blue,
                                letterSpacing: '0.3px', lineHeight: 1.2,
                            }}>
                                {settings?.systemName || t('app.hospitalName', { lng: printLang, defaultValue: 'HOSPITAL NAME' })}
                            </div>
                        </div>
                    </>
                )}
            </div>

            {/* ═══ Title banner ═══ */}
            <div style={{
                background: `linear-gradient(90deg, ${blue}, #2196F3)`,
                color: '#fff',
                textAlign: 'center',
                padding: '4px 0',
                fontSize: '10px',
                fontWeight: 'bold',
                letterSpacing: '2px',
                textTransform: 'uppercase',
                margin: '0 12px 0',
                borderRadius: '3px',
                flexShrink: 0,
            }}>
                {t('booking.ticket.title', { lng: printLang, defaultValue: 'تذكرة الموعد' })}
            </div>

            {/* ═══ Main content (scrollable area, but overflow hidden for print) ═══ */}
            <div style={{ padding: '8px 16px 4px', flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>

                {/* ── Queue Number ── */}
                {booking.queueNumber !== undefined && booking.queueNumber !== null && (
                    <div style={{
                        margin: '6px 0',
                        border: `2px dashed ${blue}`,
                        borderRadius: '6px',
                        padding: '7px 10px',
                        textAlign: 'center',
                        flexShrink: 0,
                    }}>
                        <span style={{ ...labelStyle, fontSize: '11px', display: 'block', marginBottom: '2px' }}>
                            {t('booking.ticket.queueNumber', { lng: printLang, defaultValue: 'Queue Number' })}
                        </span>
                        <span style={{ fontSize: '30px', fontWeight: '900', color: blue, lineHeight: 1 }}>
                            {booking.queueNumber}
                        </span>
                    </div>
                )}

                {/* ── Patient Name ── */}
                <div style={infoRowStyle}>
                    <span style={labelStyle}>
                        {t('reservations.table.patient', { lng: printLang })}:
                    </span>
                    <span style={{ ...valueStyle, marginInlineStart: '5px' }}>
                        {booking.patient.firstName} {booking.patient.lastName}
                    </span>
                </div>

                {/* ── Ticket ID ── */}
                <div style={infoRowStyle}>
                    <span style={labelStyle}>
                        {t('booking.ticket.ticketId', { lng: printLang, defaultValue: 'Ticket ID' })}:
                    </span>
                    <span style={{
                        ...valueStyle,
                        marginInlineStart: '5px',
                        fontSize: '10px',
                        fontFamily: 'monospace',
                        color: '#555',
                        letterSpacing: '0.3px',
                    }}>
                        {booking.reservationNumber}
                    </span>
                </div>

                {/* ── Doctor + Clinic on same line ── */}
                <div style={{
                    marginBottom: '6px',
                    paddingBottom: '5px',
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
                        <span style={{ ...valueStyle, marginInlineStart: '5px' }}>
                            {booking.doctor.name}
                        </span>
                    </div>
                    <div>
                        <span style={labelStyle}>
                            {t('reservations.table.clinic', { lng: printLang })}:
                        </span>
                        <span style={{ ...valueStyle, marginInlineStart: '5px' }}>
                            {booking.clinic?.name}
                        </span>
                    </div>
                </div>

                {/* ── Services list ── */}
                <div style={{ marginBottom: '6px' }}>
                    <div style={{ ...labelStyle, fontSize: '10px', marginBottom: '4px' }}>
                        {t('reservations.table.service', { lng: printLang, defaultValue: 'Services' })}:
                    </div>
                    <div style={{ paddingInlineStart: '4px' }}>
                        {booking.services?.map((as: any, i: number) => (
                            <div key={as.id ?? i} style={{
                                display: 'flex',
                                alignItems: 'baseline',
                                fontSize: '10px',
                                marginBottom: '2px',
                                color: '#333',
                            }}>
                                <span style={{ fontWeight: 500, whiteSpace: 'nowrap' }}>
                                    {i + 1}. {as.service.name}
                                </span>
                                <span style={{
                                    flex: 1,
                                    borderBottom: '1.5px dotted #aaa',
                                    margin: '0 4px',
                                    minWidth: '10px',
                                    alignSelf: 'flex-end',
                                    marginBottom: '3px',
                                }} />
                                <span style={{ fontWeight: 'bold', whiteSpace: 'nowrap' }}>
                                    EGP {Number(as.price).toFixed(2)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* ── Total / Discount ── */}
                <div style={{
                    borderTop: '1.5px solid #ddd',
                    paddingTop: '5px',
                    marginBottom: '5px',
                }}>
                    {hasDiscount ? (
                        /* Show strikethrough original + discounted amount */
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
                            <span style={{ color: blue, fontWeight: 'bold', fontSize: '11px' }}>
                                {t('reservations.table.price', { lng: printLang, defaultValue: 'Total' })}:
                            </span>
                            <span style={{
                                textDecoration: 'line-through',
                                color: '#999',
                                fontSize: '11px',
                            }}>
                                EGP {totalPrice.toFixed(2)}
                            </span>
                            <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#1a1a1a' }}>
                                EGP {discountedTotal.toFixed(2)}
                            </span>
                        </div>
                    ) : (
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px' }}>
                            <span style={{ color: blue, fontWeight: 'bold', fontSize: '11px' }}>
                                {t('reservations.table.price', { lng: printLang, defaultValue: 'Total' })}:
                            </span>
                            <span style={{ fontWeight: 'bold', fontSize: '13px', color: '#1a1a1a' }}>
                                EGP {totalPrice.toFixed(2)}
                            </span>
                        </div>
                    )}

                    {/* Paid amount (always show if > 0) */}
                    {paidAmount > 0 && (
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', marginTop: '3px' }}>
                            <span style={{ color: '#2e7d32', fontWeight: 600, fontSize: '10px' }}>
                                {t('payment.paidAmount', { lng: printLang, defaultValue: 'Paid' })}:
                            </span>
                            <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#2e7d32' }}>
                                EGP {paidAmount.toFixed(2)}
                            </span>
                            {remaining > 0.01 && (
                                <>
                                    <span style={{ color: '#c62828', fontWeight: 600, fontSize: '10px' }}>
                                        {t('payment.remainingBalance', { lng: printLang, defaultValue: 'Remaining' })}:
                                    </span>
                                    <span style={{ fontWeight: 'bold', fontSize: '12px', color: '#c62828' }}>
                                        EGP {remaining.toFixed(2)}
                                    </span>
                                </>
                            )}
                        </div>
                    )}
                </div>

                {/* ── Reprint notice (reprint only) ── */}
                {isReprint && (
                    <div style={{
                        border: `1.5px solid ${blue}`,
                        borderRadius: '4px',
                        padding: '4px 10px',
                        textAlign: 'center',
                        fontSize: '8.5px',
                        fontWeight: 600,
                        color: blue,
                        background: '#f0f7ff',
                        flexShrink: 0,
                    }}>
                        {isRtl
                            ? 'نسخة عن الأصل · This is a copy of the original receipt'
                            : 'This is a copy of the original receipt · نسخة عن الأصل'}
                    </div>
                )}

                {/* spacer */}
                <div style={{ flex: 1 }} />
            </div>

            {/* ═══ Footer ═══ */}
            <div style={{
                borderTop: `2px solid ${blue}`,
                padding: '6px 16px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
                gap: '3px',
                flexShrink: 0,
            }}>
                <div>
                    <span style={labelStyle}>
                        {t('reservations.table.createdBy', { lng: printLang, defaultValue: 'Receptionist' })}:
                    </span>
                    <span style={{ ...valueStyle, fontSize: '10px', marginInlineStart: '5px' }}>
                        {booking.createdBy?.username || '—'}
                    </span>
                </div>
                <div>
                    <span style={labelStyle}>
                        {t('reservations.table.dateTime', { lng: printLang, defaultValue: 'Date' })}:
                    </span>
                    <span style={{ ...valueStyle, fontSize: '10px', marginInlineStart: '5px' }}>
                        {formatDate(booking.startTime)} | {formatTime(booking.startTime)}
                    </span>
                </div>
            </div>

            {/* ═══ Bottom accent line ═══ */}
            <div style={{ height: '4px', background: `linear-gradient(90deg, ${blue}, #2196F3, ${blue})`, flexShrink: 0 }} />
        </div>
    );
}
