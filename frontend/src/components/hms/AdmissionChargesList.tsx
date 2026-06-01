import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { Trash2, Eye, User, Calendar, DollarSign } from 'lucide-react';

// Types
interface Doctor {
  id: number;
  name: string;
  specialization?: string;
}

interface HmsService {
  id: number;
  name: string;
  category: 'ACCOMMODATION' | 'SERVICE' | 'CONSUMABLE' | 'OTHER';
}

interface AdmissionCharge {
  id: number;
  description: string;
  amount: number;
  quantity: number;
  category: 'ACCOMMODATION' | 'SERVICE' | 'CONSUMABLE' | 'OTHER';
  doctorRevenueAmount: number | null;
  createdAt: string;
  isVoided: boolean;
  voidedAt?: string;
  voidReason?: string;
  performerDoctor?: Doctor;
  hmsService?: HmsService;
}

interface AdmissionChargesListProps {
  admissionId: number;
  onChargeVoided?: () => void;
}

const AdmissionChargesList: React.FC<AdmissionChargesListProps> = ({
  admissionId,
  onChargeVoided
}) => {
  // Fetch charges
  const { data: charges = [], isLoading, error, refetch } = useQuery({
    queryKey: ['admission-charges', admissionId],
    queryFn: async () => {
      const response = await fetch(`/api/hms/admissions/${admissionId}/charges`);
      if (!response.ok) throw new Error('Failed to fetch charges');
      return response.json() as Promise<AdmissionCharge[]>;
    }
  });

  const handleVoidCharge = async (chargeId: number) => {
    const reason = prompt('Please provide a reason for voiding this charge:');
    if (!reason) return;

    try {
      const response = await fetch(`/api/hms/charges/${chargeId}/void`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voidReason: reason })
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.error || 'Failed to void charge');
      }

      // Refresh the charges list
      refetch();
      onChargeVoided?.();
    } catch (error: any) {
      alert(`Error voiding charge: ${error.message}`);
    }
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      'ACCOMMODATION': 'bg-blue-100 text-blue-800',
      'SERVICE': 'bg-green-100 text-green-800',
      'CONSUMABLE': 'bg-purple-100 text-purple-800',
      'OTHER': 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-100 text-gray-800';
  };

  const formatCurrency = (amount: number | null | undefined) => {
    if (amount === null || amount === undefined) return 'EGP 0.00';
    return `EGP ${amount.toFixed(2)}`;
  };

  const totalAmount = charges
    .filter(charge => !charge.isVoided)
    .reduce((sum, charge) => sum + (charge.amount * charge.quantity), 0);

  const totalDoctorRevenue = charges
    .filter(charge => !charge.isVoided)
    .reduce((sum, charge) => sum + (charge.doctorRevenueAmount || 0), 0);

  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500"></div>
          <span className="ml-3 text-gray-600">Loading charges...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="text-center py-8">
          <div className="text-red-600 mb-2">Error loading charges</div>
          <button
            onClick={() => refetch()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Service Charges</h3>
        <div className="mt-2 flex flex-wrap gap-4 text-sm text-gray-600">
          <div className="flex items-center">
            <DollarSign className="h-4 w-4 mr-1" />
            Total: <span className="font-medium ml-1">{formatCurrency(totalAmount)}</span>
          </div>
          <div className="flex items-center">
            <User className="h-4 w-4 mr-1" />
            Doctor Revenue: <span className="font-medium ml-1">{formatCurrency(totalDoctorRevenue)}</span>
          </div>
          <div className="flex items-center">
            <Calendar className="h-4 w-4 mr-1" />
            {charges.filter(c => !c.isVoided).length} Active Charges
          </div>
        </div>
      </div>

      {/* Charges List */}
      <div className="overflow-x-auto">
        {charges.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            No charges recorded for this admission
          </div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date & Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Service
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Doctor Share
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {charges.map((charge) => (
                <tr
                  key={charge.id}
                  className={charge.isVoided ? 'bg-red-50 opacity-75' : 'hover:bg-gray-50'}
                >
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>
                      {format(new Date(charge.createdAt), 'dd MMM yyyy')}
                    </div>
                    <div className="text-gray-500">
                      {format(new Date(charge.createdAt), 'HH:mm')}
                    </div>
                    {charge.isVoided && charge.voidedAt && (
                      <div className="text-red-600 text-xs mt-1">
                        Voided: {format(new Date(charge.voidedAt), 'dd MMM HH:mm')}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">
                      {charge.description}
                    </div>
                    {charge.hmsService && (
                      <div className="text-xs text-gray-500">
                        {charge.hmsService.name}
                      </div>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {charge.performerDoctor ? (
                      <div>
                        <div className="font-medium">Dr. {charge.performerDoctor.name}</div>
                        {charge.performerDoctor.specialization && (
                          <div className="text-xs text-gray-500">
                            {charge.performerDoctor.specialization}
                          </div>
                        )}
                      </div>
                    ) : (
                      <span className="text-gray-500">Not specified</span>
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getCategoryColor(charge.category)}`}>
                      {charge.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {charge.quantity}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(charge.amount * charge.quantity)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(charge.doctorRevenueAmount)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                      charge.isVoided 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {charge.isVoided ? 'VOIDED' : 'ACTIVE'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      {!charge.isVoided && (
                        <button
                          onClick={() => handleVoidCharge(charge.id)}
                          className="text-red-600 hover:text-red-900"
                          title="Void Charge"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                      {charge.isVoided && charge.voidReason && (
                        <button
                          className="text-gray-600 hover:text-gray-900"
                          title={`Void Reason: ${charge.voidReason}`}
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Footer Summary */}
      {charges.length > 0 && (
        <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
          <div className="flex justify-between items-center text-sm">
            <div className="text-gray-600">
              {charges.filter(c => !c.isVoided).length} active charges
              {charges.filter(c => c.isVoided).length > 0 && (
                <span className="ml-2">
                  • {charges.filter(c => c.isVoided).length} voided
                </span>
              )}
            </div>
            <div className="flex space-x-6">
              <div>
                <span className="text-gray-600">Total Amount:</span>
                <span className="ml-2 font-medium text-gray-900">
                  {formatCurrency(totalAmount)}
                </span>
              </div>
              <div>
                <span className="text-gray-600">Doctor Revenue:</span>
                <span className="ml-2 font-medium text-blue-600">
                  {formatCurrency(totalDoctorRevenue)}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdmissionChargesList;
