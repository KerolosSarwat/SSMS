import { useState } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { hmsService } from '../../services/hmsService';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Loader2, User, Stethoscope, BedDouble, Activity, Phone, Clock, AlertCircle, Info, Check, FileText, Search, Package } from 'lucide-react';
import HmsAdmissionReceipt, { type HmsReceiptData } from '../../components/HmsAdmissionReceipt';
import HmsPatientStatementPrint from '../../components/print/HmsPatientStatementPrint';
import HmsConsumablesAuditPrint from '../../components/print/HmsConsumablesAuditPrint';
import { useAuth } from '../../contexts/AuthContext';

// ---------- Helpers ----------
const validatePhone = (p: string) => /^\d{11}$/.test(p.trim());
const validateName = (n: string) => n.trim().split(/\s+/).filter(Boolean).length >= 3;

export default function HmsAdmission() {
    const { t } = useTranslation();
    const { user } = useAuth();

    // --- Patient Info ---
    const [patientName, setPatientName] = useState('');
    const [patientPhone, setPatientPhone] = useState('');
    const [admissionTime, setAdmissionTime] = useState(new Date().toISOString().slice(0, 16));
    const [statementAdmissionId, setStatementAdmissionId] = useState<number | null>(null);
    const [auditAdmissionId, setAuditAdmissionId] = useState<number | null>(null);

    // --- Admission Type ---
    const [admissionType, setAdmissionType] = useState<'WARD' | 'SURGERY' | 'NURSERY'>('WARD');

    // --- Billing ---
    const [externalPartyId, setExternalPartyId] = useState<number | null>(null);
    const [coverageOverride, setCoverageOverride] = useState<number | ''>('');

    // --- Ward / Surgery room ---
    // selectedRoom = { ward, roomNumber, availableBedId }
    const [selectedRoom, setSelectedRoom] = useState<{ ward: string; roomNumber: string; availableBedId: number | null } | null>(null);

    // --- Doctor ---
    const [doctorId, setDoctorId] = useState<number | null>(null);

    // --- Surgery (simplified) ---
    const [surgeryType, setSurgeryType] = useState<string | null>(null);
    const [surgeryPackageId, setSurgeryPackageId] = useState<number | null>(null);
    const [nightlyRate, setNightlyRate] = useState<number | ''>('');
    const [consumablesAmount, setConsumablesAmount] = useState<number | ''>('');
    const [notes, setNotes] = useState('');


    // --- Payment ---
    const [depositAmount, setDepositAmount] = useState<number | ''>(0);
    // depositMethod is removed from UI per request but we can keep the selected state or default to CASH
    const [depositMethod] = useState<'CASH'>('CASH');

    // --- Validation errors ---
    const [errors, setErrors] = useState<Record<string, string>>({});

    // --- Receipt ---
    const [receiptData, setReceiptData] = useState<HmsReceiptData | null>(null);

    // --- Queries ---
    const { data: rooms = [] } = useQuery({ queryKey: ['rooms'], queryFn: hmsService.getRooms });
    const { data: packages = [] } = useQuery({ queryKey: ['packages'], queryFn: hmsService.getSurgeryPackages });
    const { data: clinicDoctors = [] } = useQuery({
        queryKey: ['clinicDoctors'],
        queryFn: async () => {
            const res = await api.get('/admin/doctors');
            return res.data.doctors || [];
        }
    });
    const { data: externalParties = [] } = useQuery({
        queryKey: ['exParties'],
        queryFn: async () => (await api.get('/external-parties')).data
    });
    const { data: activeAdmissions = [] } = useQuery({ queryKey: ['activeAdms'], queryFn: hmsService.getActiveAdmissions });
    // surgeryRoles and related useEffect are removed as team management is simplified

    // --- Derived Payment Calculations ---
    const selectedPackage = packages.find((p: any) => p.id === surgeryPackageId);
    const selectedParty = externalParties.find((ep: any) => ep.id === externalPartyId);

    // Only Surgical admissions use package fees upfront in this UI
    let baseTotal = 0;
    if (admissionType === 'SURGERY' && selectedPackage) {
        baseTotal = Number(selectedPackage.price);
    }

    // Advanced Financial Preview
    const parsedConsumables = consumablesAmount !== '' ? Number(consumablesAmount) : 0;
    const grossTotal = baseTotal + parsedConsumables;

    const hospitalFee = baseTotal * 0.10;

    const discountRate = coverageOverride !== '' ? Number(coverageOverride) : (selectedParty ? Number(selectedParty.discountRate || 0) : 0);
    const discountAmount = grossTotal * (discountRate / 100);
    const netAmount = grossTotal - discountAmount;

    const mutateAdmit = useMutation({
        mutationFn: hmsService.createAdmission,
        onSuccess: (data) => {
            const clinicDoc = clinicDoctors.find((d: any) => d.id === doctorId);
            let roomLabel: string | undefined;
            if (selectedRoom) {
                roomLabel = `${selectedRoom.ward} — ${t('hms.admission.room')} ${selectedRoom.roomNumber}`;
            }

            // Generate receipt explicitly showing the net amount vs paid
            setReceiptData({
                admissionNumber: data.admissionNumber,
                admissionType,
                patientName,
                patientPhone,
                doctorName: clinicDoc?.name,
                packageName: selectedPackage?.name,
                roomLabel,
                totalAmount: netAmount,
                paidAmount: depositAmount !== '' ? Number(depositAmount) : 0,
                remainingAmount: netAmount - (depositAmount !== '' ? Number(depositAmount) : 0),
                paymentMethod: depositMethod,
                collectedBy: user?.username || 'receptionist',
                collectedAt: new Date().toISOString()
            });
        },
        onError: (err: any) => {
            alert(`Error: ${err.response?.data?.error || err.message}`);
        }
    });

    // Room lookup
    const availableRooms = rooms.filter((r: any) => r.availableBedId !== null);
    const getRoomLabel = (r: any) => `${r.ward} — ${t('hms.admission.room')} ${r.roomNumber} (${r.availableBeds}/${r.totalBeds} ${t('hms.admission.available')})`;

    // Surgery Types & Filtered Packages
    const surgeryTypes = Array.from(new Set(packages.map((p: any) => p.surgeryType || 'General')));
    const filteredPackages = surgeryType
        ? packages.filter((p: any) => (p.surgeryType || 'General') === surgeryType)
        : packages;



    const validate = () => {
        const errs: Record<string, string> = {};
        if (!validateName(patientName)) errs.patientName = t('hms.admission.errorNameWords');
        if (!validatePhone(patientPhone)) errs.patientPhone = t('hms.admission.errorPhone11');
        if ((admissionType === 'WARD' || admissionType === 'SURGERY') && !selectedRoom)
            errs.room = t('hms.admission.errorSelectRoom');
        setErrors(errs);
        return Object.keys(errs).length === 0;
    };
    const handleAdmit = () => {
        if (!validate()) return;

        const data: any = {
            patientName,
            patientPhone,
            admissionTime: new Date(admissionTime).toISOString(),
            admissionType,
            billingMode: externalPartyId ? 'INSURANCE' : 'CASH',
            externalPartyId,
            coverageOverride: coverageOverride === '' ? null : Number(coverageOverride),
            bedId: selectedRoom?.availableBedId,
            notes: notes,
            depositAmount: depositAmount === '' ? 0 : Number(depositAmount),
            depositMethod
        };

        if (admissionType === 'SURGERY') {
            data.surgeryPackageId = surgeryPackageId;
            data.consumablesAmount = consumablesAmount || 0;
        } else {
            data.doctorId = doctorId;
            data.nightlyRate = nightlyRate || 0;
        }

        mutateAdmit.mutate(data);
    };

    const FieldError = ({ field }: { field: string }) =>
        errors[field] ? (
            <p className="text-red-500 text-xs mt-1 flex items-center gap-1">
                <AlertCircle className="h-3 w-3" /> {errors[field]}
            </p>
        ) : null;

    const inputClass = (field: string) =>
        `w-full border p-2 rounded focus:ring-2 outline-none transition ${errors[field] ? 'border-red-400 focus:ring-red-200' : 'border-slate-300 focus:ring-blue-300'}`;

    const SummaryItem = ({ icon: Icon, label, value, colorClass = "text-slate-600" }: any) => (
        <div className="flex items-center justify-between text-sm py-1.5 border-b border-slate-50 last:border-0">
            <div className="flex items-center gap-2 text-slate-400">
                <Icon className="h-4 w-4" />
                <span>{label}</span>
            </div>
            <span className={`font-medium ${colorClass}`}>{value || t('hms.admission.noRoom')}</span>
        </div>
    );

    const StepHeader = ({ num, title, colorClass }: { num: string, title: string, colorClass: string }) => (
        <CardHeader className="pb-3 border-b bg-slate-50/50">
            <CardTitle className="text-base flex items-center gap-2.5">
                <span className={`${colorClass} text-white rounded-lg h-6 w-6 flex items-center justify-center text-xs font-bold shadow-sm`}>
                    {num}
                </span>
                <span className="text-slate-700 font-bold">{title}</span>
            </CardTitle>
        </CardHeader>
    );

    const SearchableSelect = ({ items, value, onChange, placeholder, label, icon: Icon }: any) => {
        const [search, setSearch] = useState('');
        const [open, setOpen] = useState(false);
        const filtered = items.filter((it: any) =>
            it.name.toLowerCase().includes(search.toLowerCase()) ||
            it.clinic?.name?.toLowerCase().includes(search.toLowerCase())
        );
        const selected = items.find((it: any) => it.id === value);

        return (
            <div className="space-y-2 relative">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{label}</label>
                <div className="relative">
                    <button
                        type="button"
                        onClick={() => setOpen(!open)}
                        className={`w-full h-11 px-4 text-left border rounded-lg bg-slate-50/50 flex items-center justify-between transition-all ${open ? 'ring-2 ring-blue-300 border-blue-400' : 'border-slate-300'}`}
                    >
                        <div className="flex items-center gap-2 truncate">
                            {Icon && <Icon className="h-4 w-4 text-slate-400" />}
                            <span className={selected ? 'text-slate-900 font-medium' : 'text-slate-400'}>
                                {selected ? selected.name : placeholder}
                            </span>
                        </div>
                        <Search className="h-4 w-4 text-slate-400" />
                    </button>

                    {open && (
                        <div className="relative z-50 w-full mt-1 bg-white border border-slate-200 shadow-xl rounded-xl overflow-hidden animate-in fade-in zoom-in duration-100">
                            <div className="p-2 border-b bg-slate-50">
                                <input
                                    autoFocus
                                    className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg outline-none focus:ring-2 focus:ring-blue-100"
                                    placeholder={t('common.search')}
                                    value={search}
                                    onChange={e => setSearch(e.target.value)}
                                />
                            </div>
                            <div className="max-h-60 overflow-y-auto p-1">
                                {filtered.length > 0 ? filtered.map((it: any) => (
                                    <button
                                        key={it.id}
                                        onClick={() => { onChange(it.id); setOpen(false); setSearch(''); }}
                                        className={`w-full text-left px-3 py-2.5 rounded-lg text-sm transition-colors flex flex-col gap-0.5 ${value === it.id ? 'bg-blue-50 text-blue-700' : 'hover:bg-slate-50 text-slate-700'}`}
                                    >
                                        <span className="font-bold">{it.name}</span>
                                        {it.clinic && <span className="text-[10px] uppercase tracking-wider opacity-60">{it.clinic.name}</span>}
                                    </button>
                                )) : (
                                    <div className="p-4 text-center text-slate-400 text-xs italic">{t('common.noResults')}</div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                {open && <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />}
            </div>
        );
    };

    return (
        <>
            <div className="max-w-6xl mx-auto">
                <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center gap-3">
                        <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
                            <Activity className="h-6 w-6 text-white" />
                        </div>
                        <div>
                            <h1 className="text-2xl font-black text-slate-900 tracking-tight">{t('hms.admission.title')}</h1>
                            <p className="text-slate-500 text-sm hidden sm:block">{new Date().toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
                        </div>
                    </div>
                </div>

                <div className="grid lg:grid-cols-3 gap-8 items-start">
                    {/* Left: Form Flow */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* ── 1. Patient Info ── */}
                        <Card className="border-none shadow-sm overflow-hidden ring-1 ring-slate-100">
                            <StepHeader num="01" title={t('hms.admission.patientInfo')} colorClass="bg-blue-600" />
                            <CardContent className="pt-6 grid sm:grid-cols-3 gap-6">
                                <div className="sm:col-span-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">{t('hms.admission.patientName')} *</label>
                                    <div className="relative">
                                        <User className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                        <input type="text" className={`${inputClass('patientName')} pl-10 h-11 bg-slate-50/50`} placeholder={t('hms.admission.fullNamePlaceholder')}
                                            value={patientName} onChange={e => setPatientName(e.target.value)} />
                                    </div>
                                    <FieldError field="patientName" />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">{t('hms.admission.patientPhone')} *</label>
                                    <div className="relative">
                                        <Phone className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                        <input type="tel" inputMode="numeric" maxLength={11} className={`${inputClass('patientPhone')} pl-10 h-11 bg-slate-50/50`} placeholder="01xxxxxxxxx"
                                            value={patientPhone} onChange={e => setPatientPhone(e.target.value.replace(/\D/g, ''))} />
                                    </div>
                                    <FieldError field="patientPhone" />
                                </div>
                                <div className="sm:col-span-1">
                                    <label className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2 block">
                                        {admissionType === 'SURGERY' ? t('hms.admission.surgeryDate') : t('hms.admission.admissionTime')} *
                                    </label>
                                    <div className="relative">
                                        <Clock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                                        <input type="datetime-local" className={`${inputClass('time')} pl-10 h-11 bg-slate-50/50`}
                                            value={admissionTime} onChange={e => setAdmissionTime(e.target.value)} />
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        {/* ── 2. Admission Type ── */}
                        <Card className="border-none shadow-sm overflow-hidden ring-1 ring-slate-100">
                            <StepHeader num="02" title={t('hms.admission.serviceType')} colorClass="bg-purple-600" />
                            <CardContent className="pt-6">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    {([
                                        { id: 'WARD', icon: BedDouble, label: t('hms.admission.ward'), color: 'text-blue-600', bg: 'bg-blue-50' },
                                        { id: 'SURGERY', icon: Stethoscope, label: t('hms.admission.surgery'), color: 'text-rose-600', bg: 'bg-rose-50' },
                                        { id: 'NURSERY', icon: User, label: t('hms.admission.nursery'), color: 'text-amber-600', bg: 'bg-amber-50' }
                                    ] as const).map(type => (
                                        <button key={type.id}
                                            onClick={() => { setAdmissionType(type.id); setSelectedRoom(null); setDoctorId(null); setSurgeryPackageId(null); setErrors({}); }}
                                            className={`group relative flex flex-col items-center justify-center p-6 rounded-2xl border-2 transition-all duration-200 overflow-hidden ${admissionType === type.id ? 'border-purple-600 bg-purple-50/30' : 'border-slate-100 bg-white hover:border-slate-300'}`}
                                        >
                                            {admissionType === type.id && <div className="absolute top-2 right-2 h-2 w-2 rounded-full bg-purple-600 animate-pulse" />}
                                            <div className={`p-3 rounded-xl mb-3 transition-transform group-hover:scale-110 ${admissionType === type.id ? 'bg-purple-600 text-white shadow-lg shadow-purple-200' : 'bg-slate-50 text-slate-400'}`}>
                                                <type.icon className="h-6 w-6" />
                                            </div>
                                            <span className={`font-bold text-sm ${admissionType === type.id ? 'text-purple-900' : 'text-slate-500'}`}>{type.label}</span>
                                        </button>
                                    ))}
                                </div>
                            </CardContent>
                        </Card>

                        {/* ── 3. Service Details ── */}
                        <Card className="border-none shadow-sm overflow-hidden ring-1 ring-slate-100">
                            <StepHeader num="03" title={t('hms.admission.serviceDetails')} colorClass="bg-teal-600" />
                            <CardContent className="pt-6 space-y-6">
                                {admissionType === 'WARD' && (
                                    <div className="grid sm:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t('hms.admission.selectRoom')} *</label>
                                            <select className={`${inputClass('room')} h-11 bg-slate-50/50`}
                                                value={selectedRoom ? `${selectedRoom.ward}::${selectedRoom.roomNumber}` : ''}
                                                onChange={e => {
                                                    const r = rooms.find((r: any) => `${r.ward}::${r.roomNumber}` === e.target.value);
                                                    setSelectedRoom(r || null);
                                                }}>
                                                <option value="">{t('hms.admission.chooseRoom')}</option>
                                                {availableRooms.map((r: any) => (
                                                    <option key={`${r.ward}::${r.roomNumber}`} value={`${r.ward}::${r.roomNumber}`}>{getRoomLabel(r)}</option>
                                                ))}
                                            </select>
                                            <FieldError field="room" />
                                        </div>
                                        <SearchableSelect
                                            items={clinicDoctors}
                                            value={doctorId}
                                            onChange={setDoctorId}
                                            placeholder={t('hms.admission.selectDoctor')}
                                            label={t('hms.admission.attendingDoctor')}
                                            icon={Stethoscope}
                                        />
                                    </div>
                                )}

                                {admissionType === 'SURGERY' && (
                                    <div className="space-y-6">
                                        <div className="grid sm:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t('hms.admission.surgeryType')}</label>
                                                <select className={`${inputClass('surgeryType')} h-11 bg-slate-50/50`} value={surgeryType || ''} onChange={e => {
                                                    setSurgeryType(e.target.value || null);
                                                    setSurgeryPackageId(null);
                                                }}>
                                                    <option value="">{t('hms.admission.selectSurgeryType')}</option>
                                                    {surgeryTypes.map((t: any) => (
                                                        <option key={t} value={t}>{t}</option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t('hms.admission.surgeryPackage')}</label>
                                                <select className={`${inputClass('package')} h-11 bg-slate-50/50`} value={surgeryPackageId || ''} onChange={e => {
                                                    const pkgId = Number(e.target.value) || null;
                                                    setSurgeryPackageId(pkgId);
                                                    if (pkgId) {
                                                        const pkg = filteredPackages.find((p: any) => p.id === pkgId);
                                                        if (pkg) setDepositAmount(Number(pkg.price));
                                                    } else {
                                                        setDepositAmount('');
                                                    }
                                                }}>
                                                    <option value="">{t('hms.admission.selectPackage')}</option>
                                                    {filteredPackages.map((p: any) => (
                                                        <option key={p.id} value={p.id}>{p.name} — {Number(p.price).toLocaleString()} EGP</option>
                                                    ))}
                                                </select>
                                            </div>
                                        </div>
                                        <div className="grid sm:grid-cols-2 gap-6">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">{t('hms.admission.selectRoom')} *</label>
                                                <select className={`${inputClass('room')} h-11 bg-slate-50/50`}
                                                    value={selectedRoom ? `${selectedRoom.ward}::${selectedRoom.roomNumber}` : ''}
                                                    onChange={e => {
                                                        const r = rooms.find((r: any) => `${r.ward}::${r.roomNumber}` === e.target.value);
                                                        setSelectedRoom(r || null);
                                                    }}>
                                                    <option value="">{t('hms.admission.chooseRoom')}</option>
                                                    {availableRooms.map((r: any) => (
                                                        <option key={`${r.ward}::${r.roomNumber}`} value={`${r.ward}::${r.roomNumber}`}>{getRoomLabel(r)}</option>
                                                    ))}
                                                </select>
                                                <FieldError field="room" />
                                            </div>
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">External Consumables (EGP)</label>
                                                <input type="number" className={`${inputClass('consumables')} h-11 bg-slate-50/50`}
                                                    placeholder="0.00" value={consumablesAmount} onChange={e => setConsumablesAmount(e.target.value ? Number(e.target.value) : '')} />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {admissionType === 'NURSERY' && (
                                    <div className="grid sm:grid-cols-2 gap-6">
                                        <SearchableSelect
                                            items={clinicDoctors}
                                            value={doctorId}
                                            onChange={setDoctorId}
                                            placeholder={t('hms.admission.selectDoctor')}
                                            label={t('hms.admission.attendingDoctor')}
                                            icon={Stethoscope}
                                        />
                                    </div>
                                )}
                            </CardContent>
                        </Card>


                        {/* ── 4. Billing ── */}
                        <Card className="border-none shadow-sm overflow-hidden ring-1 ring-slate-100">
                            <StepHeader num="04" title={t('hms.admission.billingMode')} colorClass="bg-amber-500" />
                            <CardContent className="pt-6 opacity-100">
                                <div className="grid sm:grid-cols-2 gap-6">
                                    <div className="sm:col-span-1">
                                        {externalParties.length > 0 && (
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                                                    {t('hms.admission.insurance')} / {t('hms.admission.discount')}
                                                </label>
                                                <select className={`${inputClass('insurance')} h-11 bg-slate-50/50`} value={externalPartyId || ''} onChange={e => setExternalPartyId(Number(e.target.value) || null)}>
                                                    <option value="">{t('hms.admission.cash')} (No Discount)</option>
                                                    {externalParties.map((ep: any) => <option key={ep.id} value={ep.id}>{ep.name} - {ep.discountRate}%</option>)}
                                                </select>
                                            </div>
                                        )}
                                    </div>
                                    {externalPartyId && (
                                        <div className="sm:col-span-1">
                                            <div className="space-y-2">
                                                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                                                    Override Coverage %
                                                </label>
                                                <input type="number" className={`${inputClass('coverage')} h-11 bg-slate-50/50`}
                                                    placeholder="Leave blank to use default" value={coverageOverride} onChange={e => setCoverageOverride(e.target.value ? Number(e.target.value) : '')} />
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Right: Sticky Summary Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="sticky top-6 space-y-6">
                            <Card className="border-none shadow-xl overflow-hidden ring-1 ring-slate-100">
                                <CardHeader className="bg-slate-900 border-none pb-4">
                                    <CardTitle className="text-white text-lg flex items-center justify-between">
                                        <span className="flex items-center gap-2">
                                            <FileText className="h-5 w-5 text-blue-400" />
                                            {t('hms.admission.summary')}
                                        </span>
                                        <div className="h-8 w-8 rounded-full bg-slate-800 flex items-center justify-center">
                                            <Info className="h-4 w-4 text-slate-400" />
                                        </div>
                                    </CardTitle>
                                </CardHeader>
                                <CardContent className="p-0">
                                    <div className="p-6 space-y-4">
                                        <SummaryItem icon={User} label={t('hms.admission.patient')} value={patientName || '---'} colorClass="text-slate-900 font-bold" />
                                        <SummaryItem icon={Phone} label={t('hms.admission.patientPhone')} value={patientPhone || '01xxxxxxxxx'} />
                                        <SummaryItem icon={Activity} label={t('hms.admission.type')} value={t(`hms.admission.${admissionType.toLowerCase()}`)} colorClass="text-purple-600 font-bold" />
                                        <SummaryItem icon={Clock} label={t('hms.admission.admissionDate')} value={admissionTime.replace('T', ' ')} />
                                        <SummaryItem icon={BedDouble} label={t('hms.admission.ward')} value={selectedRoom ? `${selectedRoom.ward} - ${selectedRoom.roomNumber}` : null} />
                                        <SummaryItem icon={Stethoscope} label={t('hms.admission.surgeon')} value={clinicDoctors.find((d: any) => d.id === doctorId)?.name || '---'} />
                                        {surgeryPackageId && (
                                            <>
                                                <SummaryItem icon={Package} label={t('hms.admission.surgeryPackage')} value={packages.find((p: any) => p.id === surgeryPackageId)?.name} colorClass="text-blue-600 font-bold" />
                                                {surgeryType && <SummaryItem icon={Activity} label={t('hms.admission.surgeryType')} value={surgeryType} />}
                                            </>
                                        )}

                                        <div className="pt-4 mt-2 border-t border-slate-100 flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">القيمة الأساسية</span>
                                            <span className={`text-base font-bold text-slate-900`}>
                                                EGP {baseTotal.toLocaleString()}
                                            </span>
                                        </div>
                                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                                            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">القيمة الإجمالية</span>
                                            <span className={`text-[15px] font-bold text-slate-900`}>
                                                EGP {grossTotal.toLocaleString()}
                                            </span>
                                        </div>
                                        {discountAmount > 0 && (
                                            <div className="flex items-center justify-between">
                                                <span className="text-xs font-bold uppercase tracking-wider text-green-600">{t('hms.admission.discount')} ({discountRate}%)</span>
                                                <span className={`text-sm font-black text-green-600`}>
                                                    - EGP {(discountAmount || 0).toLocaleString()}
                                                </span>
                                            </div>
                                        )}
                                        <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                                            <span className="text-sm font-black uppercase tracking-wider text-blue-600">{t('hms.reports.printable.statement.netAmount') || 'Net Amount'}</span>
                                            <span className={`text-lg font-black text-blue-600`}>
                                                EGP {(netAmount || 0).toLocaleString()}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="bg-slate-50 p-6 space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-[10px] font-black uppercase tracking-[0.15em] text-slate-400 block mb-1">{t('hms.admission.initialDeposit')}</label>
                                            <div className="relative group">
                                                <div className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">EGP</div>
                                                <input type="number" className="w-full border-2 border-slate-200 bg-white pl-14 pr-4 h-14 rounded-xl font-black text-2xl focus:ring-4 focus:ring-blue-100 focus:border-blue-600 outline-none transition-all group-hover:border-slate-300"
                                                    placeholder="0.00" value={depositAmount} onChange={e => setDepositAmount(e.target.value ? Number(e.target.value) : '')} />
                                            </div>
                                            {(depositAmount !== '' ? Number(depositAmount) : 0) < netAmount && (
                                                <div className="flex items-center justify-between pt-1 opacity-70">
                                                    <span className="text-xs font-bold text-slate-500">{t('hms.reports.printable.statement.balance') || 'Remaining'}</span>
                                                    <span className="text-sm font-black text-red-500">EGP {(Number(netAmount || 0) - (depositAmount !== '' ? Number(depositAmount) : 0)).toLocaleString()}</span>
                                                </div>
                                            )}
                                        </div>

                                        <Button size="lg"
                                            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-black h-14 px-8 text-lg rounded-xl shadow-xl shadow-blue-200 transition-all active:scale-95 disabled:opacity-50 disabled:grayscale"
                                            onClick={handleAdmit}
                                            disabled={mutateAdmit.isPending || !patientName.trim() || !patientPhone.trim()}>
                                            {mutateAdmit.isPending ? <Loader2 className="animate-spin h-6 w-6" /> : (
                                                <span className="flex items-center gap-2">
                                                    {t('hms.admission.admitPatient')}
                                                    <Check className="h-5 w-5" />
                                                </span>
                                            )}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Info Box */}
                            <div className="bg-amber-50 rounded-2xl p-4 border-2 border-amber-100 flex gap-3 text-amber-800">
                                <Info className="h-5 w-5 shrink-0 mt-0.5" />
                                <p className="text-xs leading-relaxed font-medium">
                                    {t('hms.admission.nightlyAccumulation')}
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            {receiptData && (
                <HmsAdmissionReceipt
                    receiptData={receiptData}
                    onClose={() => {
                        setReceiptData(null);
                        setPatientName(''); setPatientPhone('');
                        setAdmissionTime(new Date().toISOString().slice(0, 16));
                        setSelectedRoom(null); setDoctorId(null);
                        setDepositAmount(0); setErrors({});
                    }}
                />
            )}

            {/* Hidden Print Wrapper */}
            {statementAdmissionId && (
                <div className="hidden print:block print:w-full print:bg-white print:fixed print:inset-0 print:z-50 print:m-0 print:p-0">
                    <StatementPrintLoader admissionId={statementAdmissionId} onClose={() => setStatementAdmissionId(null)} type="statement" />
                </div>
            )}

            {auditAdmissionId && (
                <div className="hidden print:block print:w-full print:bg-white print:fixed print:inset-0 print:z-50 print:m-0 print:p-0">
                    <StatementPrintLoader admissionId={auditAdmissionId} onClose={() => setAuditAdmissionId(null)} type="audit" />
                </div>
            )}
        </>
    );
}

// Wrapper to fetch exact details for statement printing on demand
function StatementPrintLoader({ admissionId, onClose, type }: { admissionId: number, onClose: () => void, type: 'statement' | 'audit' }) {
    const { t } = useTranslation();
    const { data: details, isLoading } = useQuery({
        queryKey: ['admissionStatement', admissionId],
        queryFn: () => hmsService.getAdmissionDetails(admissionId)
    });

    // Auto-trigger print when loaded
    import('react').then((React) => {
        React.useEffect(() => {
            if (details) {
                setTimeout(() => window.print(), 500);
            }
        }, [details]);
    });

    if (isLoading || !details) return <div className="p-10 text-center font-bold">{t('common.loading') || 'Loading Print Data...'}</div>;

    return (
        <div className="relative">
            <button onClick={onClose} className="absolute right-4 top-4 px-4 py-2 border rounded text-slate-500 hover:bg-slate-100 print:hidden z-10">{t('common.close') || 'Close Print View'}</button>
            {type === 'statement' ? (
                <HmsPatientStatementPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} />
            ) : (
                <HmsConsumablesAuditPrint admission={details.admission} groupedCharges={details.groupedExtraCharges} />
            )}
        </div>
    );
}
