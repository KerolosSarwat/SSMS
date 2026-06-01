import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Users, Settings, MapPin, Save, AlertCircle, CheckCircle } from 'lucide-react';
import { z } from 'zod';

interface Doctor {
    id: number;
    name: string;
    specialization?: string;
}

interface ServiceRule {
    doctor: Doctor;
    services: Record<string, { count: number; totalAmount: number; doctorRevenue: number }>;
    totalRevenue: number;
    totalCharges: number;
}

interface WardRulesData {
    ward: string;
    roomNumber: string;
    totalBeds: number;
    activeDoctors: number;
    doctors: ServiceRule[];
}

const assignmentSchema = z.object({
    ward: z.string().min(1, 'Ward is required'),
    roomNumber: z.string().min(1, 'Room number is required'),
    doctorId: z.number().int().positive('Doctor is required'),
    serviceType: z.enum(['ACCOMMODATION', 'SERVICE', 'CONSUMABLE', 'OTHER']),
    revenueType: z.enum(['FIXED', 'PERCENTAGE']),
    amount: z.number().min(0, 'Amount must be 0 or greater')
});

const DoctorServiceAssignment: React.FC = () => {
    const queryClient = useQueryClient();
    const [selectedWard, setSelectedWard] = useState('');
    const [selectedRoom, setSelectedRoom] = useState('');
    const [assignmentData, setAssignmentData] = useState({
        ward: '',
        roomNumber: '',
        doctorId: 0,
        serviceType: 'SERVICE' as const,
        revenueType: 'PERCENTAGE' as const,
        amount: 0
    });
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Fetch doctors
    const { data: doctors = [], isLoading: doctorsLoading } = useQuery({
        queryKey: ['doctors'],
        queryFn: async () => {
            const response = await fetch('/api/doctors');
            if (!response.ok) throw new Error('Failed to fetch doctors');
            return response.json() as Promise<Doctor[]>;
        }
    });

    // Fetch ward rules
    const { data: wardData, isLoading: wardLoading, refetch: refetchWardData } = useQuery({
        queryKey: ['ward-doctor-rules', selectedWard, selectedRoom],
        queryFn: async () => {
            if (!selectedWard || !selectedRoom) return null;
            
            const response = await fetch(`/api/hms/wards/${selectedWard}/${selectedRoom}/doctor-rules`);
            if (!response.ok) throw new Error('Failed to fetch ward rules');
            return response.json() as Promise<WardRulesData>;
        },
        enabled: !!(selectedWard && selectedRoom)
    });

    // Assignment mutation
    const assignMutation = useMutation({
        mutationFn: async (data: typeof assignmentData) => {
            const response = await fetch('/api/hms/wards/assign-doctor-service', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(data)
            });

            if (!response.ok) {
                const error = await response.json();
                throw new Error(error.error || 'Failed to assign doctor service rule');
            }

            return response.json();
        },
        onSuccess: (data) => {
            // Reset form
            setAssignmentData({
                ward: '',
                roomNumber: '',
                doctorId: 0,
                serviceType: 'SERVICE',
                revenueType: 'PERCENTAGE',
                amount: 0
            });
            setErrors({});
            
            // Refresh ward data if we're viewing the same ward
            if (selectedWard === data.ward && selectedRoom === data.roomNumber) {
                refetchWardData();
            }
            
            alert(`Successfully assigned service rule for ${data.servicesAffected} services`);
        },
        onError: (error: Error) => {
            console.error('Error assigning doctor service rule:', error);
        }
    });

    const handleAssignment = (e: React.FormEvent) => {
        e.preventDefault();
        
        try {
            const validatedData = assignmentSchema.parse(assignmentData);
            assignMutation.mutate(validatedData);
        } catch (error) {
            if (error instanceof z.ZodError) {
                const newErrors: Record<string, string> = {};
                error.issues.forEach(issue => {
                    newErrors[issue.path[0]] = issue.message;
                });
                setErrors(newErrors);
            }
        }
    };

    const updateAssignmentData = (field: keyof typeof assignmentData, value: any) => {
        setAssignmentData(prev => ({ ...prev, [field]: value }));
        if (errors[field]) {
            setErrors(prev => ({ ...prev, [field]: '' }));
        }
    };

    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('en-EG', {
            style: 'currency',
            currency: 'EGP'
        }).format(amount);
    };

    const getServiceTypeColor = (type: string) => {
        const colors = {
            'ACCOMMODATION': 'bg-blue-100 text-blue-800',
            'SERVICE': 'bg-green-100 text-green-800',
            'CONSUMABLE': 'bg-purple-100 text-purple-800',
            'OTHER': 'bg-gray-100 text-gray-800'
        };
        return colors[type as keyof typeof colors] || 'bg-gray-100 text-gray-800';
    };

    // Common ward/room combinations (you can make this dynamic)
    const commonWards = [
        { name: 'ICU', rooms: ['101', '102', '103'] },
        { name: 'General', rooms: ['201', '202', '203', '204', '205'] },
        { name: 'Private', rooms: ['301', '302', '303'] },
        { name: 'Nursery', rooms: ['401', '402'] }
    ];

    return (
        <div className="space-y-6">
            {/* Assignment Form */}
            <div className="bg-white rounded-lg shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
                    <Settings className="h-5 w-5 mr-2" />
                    Doctor Service Assignment
                </h2>
                
                <form onSubmit={handleAssignment} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {/* Ward Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <MapPin className="h-4 w-4 inline mr-1" />
                                Ward *
                            </label>
                            <select
                                value={selectedWard}
                                onChange={(e) => {
                                    setSelectedWard(e.target.value);
                                    setSelectedRoom('');
                                }}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="">Select Ward</option>
                                {commonWards.map(ward => (
                                    <option key={ward.name} value={ward.name}>
                                        {ward.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Room Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Room Number *
                            </label>
                            <select
                                value={selectedRoom}
                                onChange={(e) => setSelectedRoom(e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                                disabled={!selectedWard}
                            >
                                <option value="">Select Room</option>
                                {selectedWard && commonWards.find(w => w.name === selectedWard)?.rooms.map(room => (
                                    <option key={room} value={room}>
                                        {room}
                                    </option>
                                ))}
                            </select>
                        </div>

                        {/* Doctor Selection */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                <Users className="h-4 w-4 inline mr-1" />
                                Doctor *
                            </label>
                            <select
                                value={assignmentData.doctorId}
                                onChange={(e) => updateAssignmentData('doctorId', parseInt(e.target.value))}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.doctorId ? 'border-red-500' : 'border-gray-300'
                                }`}
                            >
                                <option value="">Select Doctor</option>
                                {doctors.map(doctor => (
                                    <option key={doctor.id} value={doctor.id}>
                                        Dr. {doctor.name} {doctor.specialization && `- ${doctor.specialization}`}
                                    </option>
                                ))}
                            </select>
                            {errors.doctorId && (
                                <p className="mt-1 text-sm text-red-600 flex items-center">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    {errors.doctorId}
                                </p>
                            )}
                        </div>

                        {/* Service Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Service Type *
                            </label>
                            <select
                                value={assignmentData.serviceType}
                                onChange={(e) => updateAssignmentData('serviceType', e.target.value)}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                            >
                                <option value="ACCOMMODATION">Accommodation</option>
                                <option value="SERVICE">Service</option>
                                <option value="CONSUMABLE">Consumable</option>
                                <option value="OTHER">Other</option>
                            </select>
                        </div>

                        {/* Revenue Type */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Revenue Type *
                            </label>
                            <div className="flex space-x-4">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="PERCENTAGE"
                                        checked={assignmentData.revenueType === 'PERCENTAGE'}
                                        onChange={(e) => updateAssignmentData('revenueType', e.target.value)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Percentage (%)</span>
                                </label>
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        value="FIXED"
                                        checked={assignmentData.revenueType === 'FIXED'}
                                        onChange={(e) => updateAssignmentData('revenueType', e.target.value)}
                                        className="mr-2"
                                    />
                                    <span className="text-sm">Fixed Amount (EGP)</span>
                                </label>
                            </div>
                        </div>

                        {/* Amount */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                Amount *
                            </label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                value={assignmentData.amount}
                                onChange={(e) => updateAssignmentData('amount', parseFloat(e.target.value) || 0)}
                                className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                                    errors.amount ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder={assignmentData.revenueType === 'PERCENTAGE' ? 'Enter percentage' : 'Enter fixed amount'}
                            />
                            {errors.amount && (
                                <p className="mt-1 text-sm text-red-600 flex items-center">
                                    <AlertCircle className="h-3 w-3 mr-1" />
                                    {errors.amount}
                                </p>
                            )}
                            <p className="mt-1 text-xs text-gray-500">
                                {assignmentData.revenueType === 'PERCENTAGE' 
                                    ? 'Enter percentage (e.g., 30 for 30%)' 
                                    : 'Enter fixed amount in EGP (e.g., 150)'}
                            </p>
                        </div>
                    </div>

                    {/* Hidden fields for ward/room */}
                    <input type="hidden" value={selectedWard} />
                    <input type="hidden" value={selectedRoom} />

                    {/* Submit Button */}
                    <div className="flex justify-end pt-4 border-t border-gray-200">
                        <button
                            type="submit"
                            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
                            disabled={assignMutation.isPending || !selectedWard || !selectedRoom || !assignmentData.doctorId}
                        >
                            {assignMutation.isPending ? (
                                <>
                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                    Assigning...
                                </>
                            ) : (
                                <>
                                    <Save className="h-4 w-4 mr-2" />
                                    Assign Service Rule
                                </>
                            )}
                        </button>
                    </div>
                </form>

                {/* Success Message */}
                {assignMutation.isSuccess && (
                    <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
                        <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
                        <span className="text-sm text-green-800">
                            Service rule assigned successfully!
                        </span>
                    </div>
                )}

                {/* Error Message */}
                {assignMutation.error && (
                    <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
                        <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
                        <span className="text-sm text-red-800">
                            {assignMutation.error.message}
                        </span>
                    </div>
                )}
            </div>

            {/* Current Ward Rules */}
            {wardData && (
                <div className="bg-white rounded-lg shadow-md p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Current Rules for {wardData.ward} - Room {wardData.roomNumber}
                    </h3>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                        <div className="bg-blue-50 p-3 rounded">
                            <div className="text-sm text-blue-600">Total Beds</div>
                            <div className="text-xl font-bold text-blue-900">{wardData.totalBeds}</div>
                        </div>
                        <div className="bg-green-50 p-3 rounded">
                            <div className="text-sm text-green-600">Active Doctors</div>
                            <div className="text-xl font-bold text-green-900">{wardData.activeDoctors}</div>
                        </div>
                        <div className="bg-purple-50 p-3 rounded">
                            <div className="text-sm text-purple-600">Total Revenue</div>
                            <div className="text-xl font-bold text-purple-900">
                                {formatCurrency(wardData.doctors.reduce((sum, d) => sum + d.totalRevenue, 0))}
                            </div>
                        </div>
                    </div>

                    {wardData.doctors.length > 0 ? (
                        <div className="space-y-4">
                            {wardData.doctors.map((doctorRule, index) => (
                                <div key={index} className="border border-gray-200 rounded-lg p-4">
                                    <div className="flex items-center justify-between mb-3">
                                        <h4 className="text-md font-medium text-gray-900">
                                            Dr. {doctorRule.doctor.name}
                                            {doctorRule.doctor.specialization && (
                                                <span className="text-gray-500 ml-2">- {doctorRule.doctor.specialization}</span>
                                            )}
                                        </h4>
                                        <div className="text-sm text-gray-600">
                                            {doctorRule.totalCharges} charges • {formatCurrency(doctorRule.totalRevenue)} revenue
                                        </div>
                                    </div>
                                    
                                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                                        {Object.entries(doctorRule.services).map(([category, data]) => (
                                            <div key={category} className="bg-gray-50 p-3 rounded">
                                                <div className="flex items-center mb-2">
                                                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getServiceTypeColor(category)}`}>
                                                        {category}
                                                    </span>
                                                </div>
                                                <div className="text-sm text-gray-600">
                                                    <div>Count: {data.count}</div>
                                                    <div>Amount: {formatCurrency(data.totalAmount)}</div>
                                                    <div>Revenue: {formatCurrency(data.doctorRevenue)}</div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-8 text-gray-500">
                            No doctor service rules found for this ward/room
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default DoctorServiceAssignment;
