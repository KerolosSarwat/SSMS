import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { hmsService, type SurgeryRole } from '../../services/hmsService';
import api from '../../lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
    Loader2, 
    Stethoscope, 
    Search, 
    Calculator, 
    User, 
    Info, 
    Save, 
    Plus, 
    X,
    TrendingUp,
    Briefcase
} from 'lucide-react';
import { toast } from 'sonner';

export default function HmsSurgeryFinancials() {
    const queryClient = useQueryClient();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedAdmissionId, setSelectedAdmissionId] = useState<number | null>(null);
    const [team, setTeam] = useState<{ id: string; role: string; doctorId: number | null; shareType: 'PERCENT' | 'FIXED'; percentageShare: number | '' }[]>([]);

    // --- Queries ---
    const { data: admissions = [], isLoading: loadingAdmissions } = useQuery({
        queryKey: ['active-surgery-admissions'],
        queryFn: async () => {
            const all = await hmsService.getActiveAdmissions();
            return all.filter((a: any) => a.admissionType === 'SURGERY');
        }
    });

    const { data: selectedAdmission, isLoading: loadingDetails } = useQuery({
        queryKey: ['hms-admission', selectedAdmissionId],
        queryFn: () => hmsService.getAdmissionDetails(selectedAdmissionId!),
        enabled: !!selectedAdmissionId
    });

    const { data: clinicDoctors = [] } = useQuery({
        queryKey: ['clinicDoctors'],
        queryFn: async () => {
            const res = await api.get('/admin/doctors');
            return res.data.doctors || [];
        }
    });

    const { data: surgeryRoles = [] } = useQuery<SurgeryRole[]>({ 
        queryKey: ['surgeryRoles'], 
        queryFn: hmsService.getSurgeryRoles
    });

    // --- Mutations ---
    const updateTeamMutation = useMutation({
        mutationFn: ({ id, team }: { id: number, team: any[] }) => hmsService.updateSurgeryTeamSplit(id, team),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['hms-admission', selectedAdmissionId] });
            toast.success("Surgery team and splits updated successfully");
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.error || "Failed to update splits");
        }
    });

    // Load existing team when admission is selected
    useEffect(() => {
        if (selectedAdmission) {
            if (selectedAdmission.surgeryTeam && selectedAdmission.surgeryTeam.length > 0) {
                setTeam(selectedAdmission.surgeryTeam.map((t: any) => ({
                    id: t.id.toString(),
                    role: t.role,
                    doctorId: t.doctorId,
                    shareType: 'PERCENT' as const,
                    percentageShare: Number(t.percentageShare)
                })));
            } else {
                // Default team if none exists
                const defaults = surgeryRoles.filter(r => r.isDefault);
                if (defaults.length > 0) {
                    setTeam(defaults.map(r => ({
                        id: Math.random().toString(),
                        role: r.name,
                        doctorId: null,
                        shareType: 'PERCENT' as const,
                        percentageShare: Number(r.defaultShare)
                    })));
                } else {
                    setTeam([
                        { id: '1', role: 'PRIMARY_SURGEON', doctorId: null, shareType: 'PERCENT' as const, percentageShare: 40 },
                        { id: '2', role: 'ANESTHESIOLOGIST', doctorId: null, shareType: 'PERCENT' as const, percentageShare: 10 }
                    ]);
                }
            }
        }
    }, [selectedAdmission, surgeryRoles]);

    const filteredAdmissions = admissions.filter((a: any) => 
        a.patient.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.patient.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.admissionNumber.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- Financial Calculations ---
    const basePrice = Number(selectedAdmission?.basePackagePrice || 0);
    const hospitalFee = basePrice * 0.10;
    const remainingBalance = basePrice - hospitalFee;
    
    const teamCalculations = team.map(t => {
        const isFixed = t.shareType === 'FIXED';
        const amount = isFixed
            ? Number(t.percentageShare || 0)
            : remainingBalance * (Number(t.percentageShare || 0) / 100);
        const displayPct = isFixed
            ? (remainingBalance > 0 ? (amount / remainingBalance) * 100 : 0)
            : Number(t.percentageShare || 0);
        return { ...t, amount, displayPct };
    });
    
    const totalTeamShare = teamCalculations.reduce((acc, curr) => acc + curr.amount, 0);
    const hospitalShareNet = remainingBalance - totalTeamShare;

    const handleSave = () => {
        if (!selectedAdmissionId) return;
        
        const validTeam = team.filter(t => t.doctorId !== null && t.percentageShare !== '');
        if (validTeam.length === 0) {
            toast.error("Please add at least one team member with a doctor and share percentage");
            return;
        }

        updateTeamMutation.mutate({
            id: selectedAdmissionId,
            team: validTeam.map(t => ({
                role: t.role,
                doctorId: t.doctorId as number,
                percentageShare: Number(t.percentageShare),
                shareType: t.shareType
            }))
        });
    };

    return (
        <div className="max-w-6xl mx-auto space-y-6">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
                        <TrendingUp className="h-6 w-6 text-white" />
                    </div>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Surgery Financials</h1>
                        <p className="text-slate-500 text-sm">Manage team shares and revenue distribution</p>
                    </div>
                </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-6">
                {/* Left: Admission Selection */}
                <Card className="lg:col-span-1 border-none shadow-sm ring-1 ring-slate-100">
                    <CardHeader className="pb-3 border-b bg-slate-50/50">
                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                            <Search className="h-4 w-4 text-blue-600" />
                            Select Surgery Case
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 space-y-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                            <input 
                                type="text"
                                className="w-full pl-10 pr-4 py-2 bg-slate-100 border-none rounded-lg text-sm focus:ring-2 focus:ring-blue-100 outline-none"
                                placeholder="Search patient or ADM#..."
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>

                        <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                            {loadingAdmissions ? (
                                <div className="flex justify-center p-8"><Loader2 className="h-6 w-6 animate-spin text-blue-600" /></div>
                            ) : filteredAdmissions.length === 0 ? (
                                <p className="text-center py-8 text-slate-400 text-xs italic">No active surgeries found</p>
                            ) : (
                                filteredAdmissions.map((a: any) => (
                                    <button
                                        key={a.id}
                                        onClick={() => setSelectedAdmissionId(a.id)}
                                        className={`w-full text-left p-4 rounded-xl transition-all border-2 ${selectedAdmissionId === a.id ? 'border-blue-600 bg-blue-50 shadow-sm' : 'border-transparent bg-white hover:bg-slate-50'}`}
                                    >
                                        <div className="flex justify-between items-start mb-1">
                                            <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 bg-blue-100/50 px-2 py-0.5 rounded">
                                                {a.admissionNumber}
                                            </span>
                                            <span className="text-[10px] text-slate-400 font-mono">
                                                {new Date(a.admittedAt).toLocaleDateString()}
                                            </span>
                                        </div>
                                        <p className="font-bold text-slate-900">{a.patient.firstName} {a.patient.lastName}</p>
                                        <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                                            <Briefcase className="h-3 w-3" />
                                            {a.surgeryPackage?.name || 'Manual Case'}
                                        </p>
                                    </button>
                                ))
                            )}
                        </div>
                    </CardContent>
                </Card>

                {/* Right: Management & Preview */}
                <div className="lg:col-span-2 space-y-6">
                    {!selectedAdmissionId ? (
                        <div className="h-[400px] flex flex-col items-center justify-center bg-slate-50 rounded-3xl border-2 border-dashed border-slate-200 text-slate-400">
                            <Stethoscope className="h-12 w-12 mb-4 opacity-20" />
                            <p className="font-medium">Select an admission from the list to manage financials</p>
                        </div>
                    ) : loadingDetails ? (
                        <div className="h-[400px] flex items-center justify-center bg-white rounded-3xl shadow-sm border border-slate-100">
                            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
                        </div>
                    ) : (
                        <>
                            {/* Case Context Bio */}
                            <Card className="border-none shadow-sm ring-1 ring-slate-100 overflow-hidden">
                                <div className="bg-slate-900 p-6 text-white flex justify-between items-center">
                                    <div>
                                        <h2 className="text-xl font-black">{selectedAdmission.patient.firstName} {selectedAdmission.patient.lastName}</h2>
                                        <p className="text-slate-400 text-sm flex items-center gap-2">
                                            {selectedAdmission.admissionNumber} • {selectedAdmission.surgeryPackage?.name || 'Surgery'}
                                        </p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs font-bold text-slate-500 uppercase tracking-widest leading-none mb-1">Base Price</p>
                                        <p className="text-2xl font-black text-blue-400">{Number(selectedAdmission.basePackagePrice).toLocaleString()} EGP</p>
                                    </div>
                                </div>
                            </Card>

                            <div className="grid md:grid-cols-2 gap-6">
                                {/* Team Management */}
                                <Card className="border-none shadow-sm ring-1 ring-slate-100">
                                    <CardHeader className="pb-3 border-b flex flex-row items-center justify-between">
                                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                                            <User className="h-4 w-4 text-blue-600" />
                                            Surgery Team
                                        </CardTitle>
                                        <Button 
                                            size="sm" 
                                            variant="ghost" 
                                            className="h-8 text-[10px] font-black uppercase text-blue-600 hover:bg-blue-50"
                                            onClick={() => setTeam([...team, { id: Math.random().toString(), role: surgeryRoles[0]?.name || 'Staff', doctorId: null, shareType: 'PERCENT', percentageShare: Number(surgeryRoles[0]?.defaultShare || 5) }])}
                                        >
                                            <Plus className="h-3.5 w-3.5 mr-1" />
                                            Add Member
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="p-4 space-y-3">
                                        {team.map((t, index) => (
                                            <div key={t.id} className="space-y-2 p-3 bg-slate-50 rounded-xl border border-slate-100 relative group">
                                                <button 
                                                    onClick={() => {
                                                        const newTeam = [...team];
                                                        newTeam.splice(index, 1);
                                                        setTeam(newTeam);
                                                    }}
                                                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white shadow-sm border border-slate-100 flex items-center justify-center text-slate-300 hover:text-red-500 transition-colors z-10"
                                                >
                                                    <X className="h-3 w-3" />
                                                </button>
                                                
                                                <div className="grid grid-cols-2 gap-2">
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Role</label>
                                                        <select 
                                                            className="w-full text-xs border-none bg-white rounded-lg p-2 font-bold text-slate-700 outline-none ring-1 ring-slate-200"
                                                            value={t.role}
                                                            onChange={e => {
                                                                const newTeam = [...team];
                                                                newTeam[index].role = e.target.value;
                                                                const roleObj = surgeryRoles.find(r => r.name === e.target.value);
                                                                if (roleObj) newTeam[index].percentageShare = Number(roleObj.defaultShare);
                                                                setTeam(newTeam);
                                                            }}
                                                        >
                                                            {surgeryRoles.map(r => <option key={r.id} value={r.name}>{r.name}</option>)}
                                                        </select>
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Share Type</label>
                                                        <div className="flex rounded-lg overflow-hidden ring-1 ring-slate-200 h-[30px] text-[11px] font-bold">
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newTeam = [...team];
                                                                    newTeam[index].shareType = 'PERCENT';
                                                                    setTeam(newTeam);
                                                                }}
                                                                className={`flex-1 transition-colors ${t.shareType !== 'FIXED' ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                                                            >%</button>
                                                            <button
                                                                type="button"
                                                                onClick={() => {
                                                                    const newTeam = [...team];
                                                                    newTeam[index].shareType = 'FIXED';
                                                                    setTeam(newTeam);
                                                                }}
                                                                className={`flex-1 transition-colors border-l border-slate-200 ${t.shareType === 'FIXED' ? 'bg-blue-600 text-white' : 'bg-white text-slate-500 hover:bg-slate-50'}`}
                                                            >EGP</button>
                                                        </div>
                                                    </div>
                                                    <div>
                                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">{t.shareType === 'FIXED' ? 'Amount (EGP)' : 'Share %'}</label>
                                                        <div className="relative">
                                                            <input 
                                                                type="number"
                                                                className="w-full text-xs border-none bg-white rounded-lg p-2 font-bold text-slate-700 outline-none ring-1 ring-slate-200 pr-6"
                                                                placeholder={t.shareType === 'FIXED' ? '0.00' : '0'}
                                                                value={t.percentageShare}
                                                                onChange={e => {
                                                                    const newTeam = [...team];
                                                                    newTeam[index].percentageShare = e.target.value ? Number(e.target.value) : '';
                                                                    setTeam(newTeam);
                                                                }}
                                                            />
                                                            <span className="absolute right-2 top-2 text-[10px] font-bold text-slate-300">{t.shareType === 'FIXED' ? 'E£' : '%'}</span>
                                                        </div>
                                                    </div>
                                                </div>
                                                
                                                <div>
                                                    <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Performer</label>
                                                    <select 
                                                        className="w-full text-xs border-none bg-white rounded-lg p-2 font-bold text-slate-700 outline-none ring-1 ring-slate-200"
                                                        value={t.doctorId || ''}
                                                        onChange={e => {
                                                            const newTeam = [...team];
                                                            newTeam[index].doctorId = e.target.value ? Number(e.target.value) : null;
                                                            setTeam(newTeam);
                                                        }}
                                                    >
                                                        <option value="">Select Doctor...</option>
                                                        {clinicDoctors.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                        ))}

                                        {team.length === 0 && (
                                            <div className="py-8 text-center text-slate-300 italic text-xs">
                                                No team members assigned.
                                            </div>
                                        )}

                                        <Button 
                                            className="w-full bg-blue-600 hover:bg-blue-700 font-bold mt-4"
                                            onClick={handleSave}
                                            disabled={updateTeamMutation.isPending}
                                        >
                                            {updateTeamMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                                            Save Split Configuration
                                        </Button>
                                    </CardContent>
                                </Card>

                                {/* Live Split Preview */}
                                <Card className="border-none shadow-sm ring-1 ring-slate-100 bg-slate-50/50">
                                    <CardHeader className="pb-3 border-b">
                                        <CardTitle className="text-sm font-bold flex items-center gap-2">
                                            <Calculator className="h-4 w-4 text-emerald-600" />
                                            Live Revenue Preview
                                        </CardTitle>
                                    </CardHeader>
                                    <CardContent className="p-0">
                                        <div className="p-6 space-y-4">
                                            <div className="flex justify-between items-center text-xs">
                                                <span className="font-bold text-slate-500 uppercase tracking-widest">Base Package</span>
                                                <span className="font-black text-slate-900">{basePrice.toLocaleString()} EGP</span>
                                            </div>
                                            <div className="flex justify-between items-center text-xs pb-4 border-b border-slate-200">
                                                <span className="font-bold text-slate-500 uppercase tracking-widest flex items-center gap-1">
                                                    Hospital Fee
                                                    <span className="text-[10px] bg-slate-200 px-1.5 py-0.5 rounded text-slate-600">10%</span>
                                                </span>
                                                <span className="font-black text-rose-600">-{hospitalFee.toLocaleString()} EGP</span>
                                            </div>

                                            <div className="space-y-3 py-4 border-b border-slate-200">
                                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4">Team Distribution</p>
                                                {teamCalculations.map((t, idx) => (
                                                    <div key={idx} className="flex justify-between items-center">
                                                        <div className="space-y-1">
                                                            <p className="text-xs font-bold text-slate-800 uppercase tracking-tight leading-none">{t.role}</p>
                                                            <p className="text-[10px] text-blue-600 font-medium">
                                                                {clinicDoctors.find((d: any) => d.id === t.doctorId)?.name || 'Unassigned'}
                                                            </p>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xs font-black text-slate-900">{t.amount.toLocaleString(undefined, { maximumFractionDigits: 2 })} EGP</p>
                                                            <p className="text-[10px] text-slate-400 font-bold">{t.displayPct.toFixed(1)}%</p>
                                                        </div>
                                                    </div>
                                                ))}
                                                {team.length === 0 && <p className="text-xs text-slate-400 italic">No distribution shares defined</p>}
                                            </div>

                                            <div className="pt-4 space-y-4">
                                                <div className="flex justify-between items-center bg-white p-4 rounded-2xl shadow-sm border border-slate-100">
                                                    <div className="flex items-center gap-3">
                                                        <div className="h-10 w-10 rounded-xl bg-emerald-100 flex items-center justify-center">
                                                            <TrendingUp className="h-5 w-5 text-emerald-600" />
                                                        </div>
                                                        <div>
                                                            <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Net Hospital Share</p>
                                                            <p className="text-xl font-black text-emerald-600 leading-none">{hospitalShareNet.toLocaleString()} EGP</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="text-[10px] font-bold text-slate-400">POOL RESIDUE</p>
                                                        <p className="text-xs font-black text-slate-900">
                                                            {((hospitalShareNet / remainingBalance) * 100).toFixed(1)}%
                                                        </p>
                                                    </div>
                                                </div>

                                                <div className="bg-amber-50 p-4 rounded-2xl border border-amber-100 flex gap-3 text-amber-800">
                                                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                                                    <p className="text-[10px] leading-relaxed font-medium">
                                                        <strong>Golden Formula:</strong> Hospital takes 10% first. The rest is the "Commission Pool". Team shares are calculated from this pool. Hospital takes whatever is left after team distribution.
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>
                            </div>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
