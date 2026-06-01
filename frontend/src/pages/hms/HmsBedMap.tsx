import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useTranslation } from "react-i18next";
import { hmsService } from "../../services/hmsService";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, DoorOpen, Users, CheckCircle } from "lucide-react";

// Group flat beds list into rooms
function groupToRooms(beds: any[]) {
    const map = new Map<string, {
        ward: string;
        roomNumber: string;
        beds: any[];
    }>();

    for (const bed of beds) {
        const key = `${bed.ward}::${bed.roomNumber}`;
        if (!map.has(key)) map.set(key, { ward: bed.ward, roomNumber: bed.roomNumber, beds: [] });
        map.get(key)!.beds.push(bed);
    }

    return Array.from(map.values()).map(room => {
        const total = room.beds.length;
        const occupied = room.beds.filter((b: any) => b.status === "OCCUPIED").length;
        const available = room.beds.filter((b: any) => b.status === "AVAILABLE").length;
        const cleaning = room.beds.filter((b: any) => b.status === "NEEDS_CLEANING").length;
        // Current patients in this room
        const patients = room.beds
            .flatMap((b: any) => b.admissions || [])
            .filter((a: any) => a.status === "ACTIVE");
        return { ...room, total, occupied, available, cleaning, patients };
    });
}

export default function HmsBedMap() {
    const { t } = useTranslation();
    const queryClient = useQueryClient();
    const [selectedWard, setSelectedWard] = useState<string>("all");

    const { data: beds = [], isLoading } = useQuery({
        queryKey: ["beds"],
        queryFn: hmsService.getBeds,
    });

    const mutateClean = useMutation({
        mutationFn: (bedId: number) => hmsService.updateBedStatus(bedId, "AVAILABLE"),
        onSuccess: () => queryClient.invalidateQueries({ queryKey: ["beds"] }),
    });

    if (isLoading) {
        return (
            <div className="flex items-center justify-center h-64">
                <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
            </div>
        );
    }

    const rooms = groupToRooms(beds);
    const wards = Array.from(new Set(rooms.map(r => r.ward)));
    const filteredRooms = selectedWard === "all" ? rooms : rooms.filter(r => r.ward === selectedWard);

    // Global stats
    const totalBeds = beds.length;
    const totalAvailable = beds.filter((b: any) => b.status === "AVAILABLE").length;
    const totalOccupied = beds.filter((b: any) => b.status === "OCCUPIED").length;
    const totalCleaning = beds.filter((b: any) => b.status === "NEEDS_CLEANING").length;

    const getRoomStatus = (room: ReturnType<typeof groupToRooms>[0]) => {
        if (room.occupied === room.total) return "full";
        if (room.occupied === 0 && room.cleaning === 0) return "empty";
        return "partial";
    };

    const roomBorderColor = (room: ReturnType<typeof groupToRooms>[0]) => {
        const s = getRoomStatus(room);
        if (s === "full") return "border-l-red-500";
        if (s === "empty") return "border-l-green-500";
        return "border-l-amber-500";
    };

    const roomHeaderBg = (room: ReturnType<typeof groupToRooms>[0]) => {
        const s = getRoomStatus(room);
        if (s === "full") return "bg-red-50 text-red-800";
        if (s === "empty") return "bg-green-50 text-green-800";
        return "bg-amber-50 text-amber-800";
    };

    const capacityPercent = (room: ReturnType<typeof groupToRooms>[0]) =>
        Math.round((room.occupied / room.total) * 100);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">{t('hms.bedMap.title')}</h1>
                    <div className="flex flex-wrap gap-4 mt-2 text-sm">
                        <span className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-green-500" />
                            {t('hms.bedMap.available')}: <strong>{totalAvailable}</strong>
                        </span>
                        <span className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-red-500" />
                            {t('hms.bedMap.occupied')}: <strong>{totalOccupied}</strong>
                        </span>
                        <span className="flex items-center gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-amber-500" />
                            {t('hms.bedMap.cleaning')}: <strong>{totalCleaning}</strong>
                        </span>
                        <span className="text-slate-500">
                            {t('hms.bedMap.total')}: <strong>{totalBeds}</strong> {t('hms.bedMap.beds')}
                            {' '}/ <strong>{rooms.length}</strong> {t('hms.bedMap.rooms')}
                        </span>
                    </div>
                </div>

                {/* Ward filter */}
                <select
                    className="border rounded-md px-3 py-2 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 outline-none"
                    value={selectedWard}
                    onChange={e => setSelectedWard(e.target.value)}
                >
                    <option value="all">{t('hms.bedMap.allWards')}</option>
                    {wards.map(w => (
                        <option key={w} value={w}>{w}</option>
                    ))}
                </select>
            </div>

            {/* Room grid */}
            {filteredRooms.length === 0 ? (
                <div className="text-center py-20 text-slate-400">
                    <DoorOpen className="h-12 w-12 mx-auto mb-3 opacity-30" />
                    <p className="font-medium">{t('hms.bedMap.noRooms')}</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                    {filteredRooms.map(room => (
                        <Card
                            key={`${room.ward}::${room.roomNumber}`}
                            className={`overflow-hidden border-l-4 transition-all hover:shadow-lg ${roomBorderColor(room)}`}
                        >
                            <CardContent className="p-0">
                                {/* Room Header */}
                                <div className={`px-4 py-3 flex items-center justify-between ${roomHeaderBg(room)}`}>
                                    <div className="flex items-center gap-2">
                                        <DoorOpen className="h-5 w-5 opacity-70" />
                                        <span className="font-bold text-lg">{t('hms.bedMap.room')} {room.roomNumber}</span>
                                    </div>
                                    <span className="text-xs font-semibold bg-white/60 px-2 py-0.5 rounded-full">
                                        {room.ward}
                                    </span>
                                </div>

                                {/* Capacity bar */}
                                <div className="px-4 py-3 space-y-2">
                                    <div className="flex justify-between text-xs text-slate-500 font-medium">
                                        <span className="flex items-center gap-1">
                                            <Users className="h-3 w-3" />
                                            {t('hms.bedMap.capacity')}: {room.occupied}/{room.total}
                                        </span>
                                        <span>{capacityPercent(room)}%</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                                        <div
                                            className={`h-full rounded-full transition-all duration-500 ${
                                                capacityPercent(room) >= 100 ? 'bg-red-500' :
                                                capacityPercent(room) >= 60 ? 'bg-amber-500' : 'bg-green-500'
                                            }`}
                                            style={{ width: `${capacityPercent(room)}%` }}
                                        />
                                    </div>

                                    {/* Bed status breakdown */}
                                    <div className="grid grid-cols-3 gap-1 text-center mt-1">
                                        <div className="bg-green-50 rounded p-1">
                                            <div className="text-green-700 font-bold text-base">{room.available}</div>
                                            <div className="text-green-600 text-[10px]">{t('hms.bedMap.free')}</div>
                                        </div>
                                        <div className="bg-red-50 rounded p-1">
                                            <div className="text-red-700 font-bold text-base">{room.occupied}</div>
                                            <div className="text-red-600 text-[10px]">{t('hms.bedMap.occupied')}</div>
                                        </div>
                                        <div className="bg-amber-50 rounded p-1">
                                            <div className="text-amber-700 font-bold text-base">{room.cleaning}</div>
                                            <div className="text-amber-600 text-[10px]">{t('hms.bedMap.cleaning')}</div>
                                        </div>
                                    </div>

                                    {/* Current patients */}
                                    {room.patients.length > 0 && (
                                        <div className="mt-2 space-y-1 border-t pt-2">
                                            {room.patients.slice(0, 3).map((a: any) => (
                                                <div key={a.id} className="text-xs text-slate-600 flex justify-between">
                                                    <span className="font-medium truncate flex items-center gap-1.5">
                                                        <div className={`h-2 w-2 rounded-full shrink-0 ${Number(a.totalPaid) >= Number(a.totalAmount) ? 'bg-green-500' : (Number(a.totalPaid) > 0 ? 'bg-yellow-400' : 'bg-red-500')}`} title={`Paid: ${a.totalPaid} / Total: ${a.totalAmount}`} />
                                                        {a.patient?.firstName} {a.patient?.lastName}
                                                    </span>
                                                    <span className="text-slate-400 text-[10px] shrink-0 ml-1">#{a.admissionNumber}</span>
                                                </div>
                                            ))}
                                            {room.patients.length > 3 && (
                                                <div className="text-xs text-slate-400 italic">+{room.patients.length - 3} more</div>
                                            )}
                                        </div>
                                    )}

                                    {/* Mark all cleaning beds as cleaned */}
                                    {room.cleaning > 0 && (
                                        <button
                                            className="w-full mt-2 flex items-center justify-center gap-1.5 text-xs font-semibold py-1.5 rounded border border-amber-300 text-amber-700 hover:bg-amber-50 transition disabled:opacity-50"
                                            onClick={() => {
                                                const cleaningBeds = room.beds.filter((b: any) => b.status === "NEEDS_CLEANING");
                                                cleaningBeds.forEach((b: any) => mutateClean.mutate(b.id));
                                            }}
                                            disabled={mutateClean.isPending}
                                        >
                                            {mutateClean.isPending
                                                ? <Loader2 className="h-3 w-3 animate-spin" />
                                                : <CheckCircle className="h-3 w-3" />
                                            }
                                            {t('hms.bedMap.markCleaned')}
                                        </button>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
