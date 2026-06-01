import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { z } from 'zod';
import { Plus, AlertCircle, CheckCircle } from 'lucide-react';

// Types
interface HmsService {
  id: number;
  name: string;
  category: 'ACCOMMODATION' | 'SERVICE' | 'CONSUMABLE' | 'OTHER';
  basePrice: number;
  isActive: boolean;
}

interface Doctor {
  id: number;
  name: string;
  specialization?: string;
}

interface ServiceChargeRequest {
  hmsServiceId: number;
  performerDoctorId: number;
  quantity: number;
  notes?: string;
}

interface ServiceChargeResponse {
  id: number;
  description: string;
  amount: number;
  quantity: number;
  performerDoctor: {
    id: number;
    name: string;
  };
  doctorRevenueAmount: number;
  createdAt: string;
}

// Validation schema
const chargeSchema = z.object({
  hmsServiceId: z.number().min(1, 'Please select a service'),
  performerDoctorId: z.number().min(1, 'Please select a performer'),
  quantity: z.number().min(1, 'Quantity must be at least 1'),
  notes: z.string().optional()
});

interface ServiceChargeFormProps {
  admissionId: number;
  admissionNumber: string;
  patientName: string;
  onSuccess?: (charge: ServiceChargeResponse) => void;
}

const ServiceChargeForm: React.FC<ServiceChargeFormProps> = ({
  admissionId,
  admissionNumber,
  patientName,
  onSuccess
}) => {
  const queryClient = useQueryClient();
  const [formData, setFormData] = useState<ServiceChargeRequest>({
    hmsServiceId: 0,
    performerDoctorId: 0,
    quantity: 1,
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [doctorRevenue, setDoctorRevenue] = useState<number>(0);

  // Fetch services
  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ['hms-services'],
    queryFn: async () => {
      const response = await fetch('/api/hms/services');
      if (!response.ok) throw new Error('Failed to fetch services');
      return response.json() as Promise<HmsService[]>;
    }
  });

  // Fetch doctors
  const { data: doctors = [], isLoading: doctorsLoading } = useQuery({
    queryKey: ['doctors'],
    queryFn: async () => {
      const response = await fetch('/api/doctors');
      if (!response.ok) throw new Error('Failed to fetch doctors');
      return response.json() as Promise<Doctor[]>;
    }
  });

  // Calculate doctor's revenue when service or doctor changes
  useEffect(() => {
    if (formData.hmsServiceId && formData.performerDoctorId && formData.quantity) {
      calculateDoctorRevenue();
    } else {
      setDoctorRevenue(0);
    }
  }, [formData.hmsServiceId, formData.performerDoctorId, formData.quantity]);

  const calculateDoctorRevenue = async () => {
    try {
      const response = await fetch('/api/hms/services/calculate-revenue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceId: formData.hmsServiceId,
          doctorId: formData.performerDoctorId,
          servicePrice: selectedService?.basePrice || 0,
          quantity: formData.quantity
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        setDoctorRevenue(data.revenue);
      }
    } catch (error) {
      console.error('Error calculating doctor revenue:', error);
    }
  };

  // Create charge mutation
  const createChargeMutation = useMutation({
    mutationFn: async (data: ServiceChargeRequest) => {
      const response = await fetch(`/api/hms/admissions/${admissionId}/charges`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to create charge');
      }
      
      return response.json() as Promise<ServiceChargeResponse>;
    },
    onSuccess: (data) => {
      // Reset form
      setFormData({
        hmsServiceId: 0,
        performerDoctorId: 0,
        quantity: 1,
        notes: ''
      });
      setDoctorRevenue(0);
      setErrors({});
      
      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['admission-charges', admissionId] });
      
      onSuccess?.(data);
    },
    onError: (error: Error) => {
      console.error('Error creating charge:', error);
    }
  });

  const selectedService = services.find(s => s.id === formData.hmsServiceId);
  const selectedDoctor = doctors.find(d => d.id === formData.performerDoctorId);
  const totalAmount = (selectedService?.basePrice || 0) * formData.quantity;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const validatedData = chargeSchema.parse(formData);
      createChargeMutation.mutate(validatedData);
    } catch (error) {
      if (error instanceof z.ZodError) {
        const newErrors: Record<string, string> = {};
        error.issues.forEach((err: any) => {
          newErrors[err.path[0]] = err.message;
        });
        setErrors(newErrors);
      }
    }
  };

  const updateFormData = (field: keyof ServiceChargeRequest, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      {/* Header */}
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Add Service Charge</h3>
        <div className="text-sm text-gray-600">
          <span className="font-medium">Admission:</span> {admissionNumber} | 
          <span className="font-medium ml-2">Patient:</span> {patientName}
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Service Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Service *
          </label>
          <div className="relative">
            <select
              value={formData.hmsServiceId}
              onChange={(e) => updateFormData('hmsServiceId', parseInt(e.target.value))}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.hmsServiceId ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={servicesLoading || createChargeMutation.isPending}
            >
              <option value="">Select a service...</option>
              {services.map(service => (
                <option key={service.id} value={service.id}>
                  {service.name} - EGP {service.basePrice.toFixed(2)}
                </option>
              ))}
            </select>
            {servicesLoading && (
              <div className="absolute right-2 top-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
          {errors.hmsServiceId && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errors.hmsServiceId}
            </p>
          )}
        </div>

        {/* Performer Selection */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Performed By *
          </label>
          <div className="relative">
            <select
              value={formData.performerDoctorId}
              onChange={(e) => updateFormData('performerDoctorId', parseInt(e.target.value))}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.performerDoctorId ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={doctorsLoading || createChargeMutation.isPending}
            >
              <option value="">Select a doctor...</option>
              {doctors.map(doctor => (
                <option key={doctor.id} value={doctor.id}>
                  Dr. {doctor.name} {doctor.specialization && `- ${doctor.specialization}`}
                </option>
              ))}
            </select>
            {doctorsLoading && (
              <div className="absolute right-2 top-2">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-500"></div>
              </div>
            )}
          </div>
          {errors.performerDoctorId && (
            <p className="mt-1 text-sm text-red-600 flex items-center">
              <AlertCircle className="h-3 w-3 mr-1" />
              {errors.performerDoctorId}
            </p>
          )}
        </div>

        {/* Quantity and Price Display */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quantity *
            </label>
            <input
              type="number"
              min="1"
              value={formData.quantity}
              onChange={(e) => updateFormData('quantity', parseInt(e.target.value))}
              className={`w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                errors.quantity ? 'border-red-500' : 'border-gray-300'
              }`}
              disabled={createChargeMutation.isPending}
            />
            {errors.quantity && (
              <p className="mt-1 text-sm text-red-600 flex items-center">
                <AlertCircle className="h-3 w-3 mr-1" />
                {errors.quantity}
              </p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Unit Price
            </label>
            <div className="px-3 py-2 bg-gray-50 border border-gray-300 rounded-md">
              EGP {selectedService?.basePrice.toFixed(2) || '0.00'}
            </div>
          </div>
        </div>

        {/* Revenue Summary */}
        {(selectedService && selectedDoctor) && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
            <h4 className="text-sm font-medium text-blue-900 mb-2">Revenue Summary</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span className="text-blue-700">Total Amount:</span>
                <span className="font-medium text-blue-900">
                  EGP {totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Dr. {selectedDoctor.name}'s Share:</span>
                <span className="font-medium text-blue-900">
                  EGP {doctorRevenue.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-blue-700">Hospital Share:</span>
                <span className="font-medium text-blue-900">
                  EGP {(totalAmount - doctorRevenue).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Notes */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Notes (optional)
          </label>
          <textarea
            value={formData.notes}
            onChange={(e) => updateFormData('notes', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="Add any additional notes about this service..."
            disabled={createChargeMutation.isPending}
          />
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-3 pt-4">
          <button
            type="button"
            onClick={() => {
              setFormData({
                hmsServiceId: 0,
                performerDoctorId: 0,
                quantity: 1,
                notes: ''
              });
              setDoctorRevenue(0);
              setErrors({});
            }}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-gray-500"
            disabled={createChargeMutation.isPending}
          >
            Clear
          </button>
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
            disabled={createChargeMutation.isPending || !formData.hmsServiceId || !formData.performerDoctorId}
          >
            {createChargeMutation.isPending ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Adding Charge...
              </>
            ) : (
              <>
                <Plus className="h-4 w-4 mr-2" />
                Add Charge
              </>
            )}
          </button>
        </div>
      </form>

      {/* Success Message */}
      {createChargeMutation.isSuccess && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-md flex items-center">
          <CheckCircle className="h-4 w-4 text-green-600 mr-2" />
          <span className="text-sm text-green-800">
            Service charge added successfully!
          </span>
        </div>
      )}

      {/* Error Message */}
      {createChargeMutation.error && (
        <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md flex items-center">
          <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
          <span className="text-sm text-red-800">
            {createChargeMutation.error.message}
          </span>
        </div>
      )}
    </div>
  );
};

export default ServiceChargeForm;
