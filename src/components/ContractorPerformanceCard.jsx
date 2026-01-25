import { getRatingColor, getPaymentAdvice } from '../utils/helpers';
import Badge from './ui/Badge';

export default function ContractorPerformanceCard({ contractor, rating, defectsCount = 0, showPaymentAdvice = false }) {
  const paymentAdvice = rating ? getPaymentAdvice(rating) : null;

  return (
    <div className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          <h4 className="font-semibold text-gray-900">{contractor?.company_name || 'Unknown Contractor'}</h4>
          {contractor?.contact_person && (
            <p className="text-sm text-gray-600">{contractor.contact_person}</p>
          )}
        </div>
        
        {/* Rating Badge */}
        {rating !== null && rating !== undefined && (
          <div className={`px-3 py-1 rounded-full ${getRatingColor(rating)}`}>
            <span className="font-bold text-lg">{rating}/10</span>
          </div>
        )}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-3 gap-3 mb-3">
        {/* Projects */}
        <div className="text-center">
          <p className="text-2xl font-bold text-gray-900">{contractor?.total_projects || 0}</p>
          <p className="text-xs text-gray-600">Total Projects</p>
        </div>
        
        {/* Active Projects */}
        <div className="text-center">
          <p className="text-2xl font-bold text-blue-600">{contractor?.active_projects || 0}</p>
          <p className="text-xs text-gray-600">Active</p>
        </div>
        
        {/* Completed Projects */}
        <div className="text-center">
          <p className="text-2xl font-bold text-green-600">{contractor?.completed_projects || 0}</p>
          <p className="text-xs text-gray-600">Completed</p>
        </div>
      </div>

      {/* Defects Warning (if any) */}
      {defectsCount > 0 && (
        <div className="flex items-center gap-2 mb-3 p-2 bg-orange-50 border border-orange-200 rounded">
          <span className="text-orange-600">⚠️</span>
          <p className="text-sm text-orange-800">
            <span className="font-semibold">{defectsCount}</span> open {defectsCount === 1 ? 'issue' : 'issues'}
          </p>
        </div>
      )}

      {/* Payment Advice */}
      {showPaymentAdvice && paymentAdvice && (
        <div className={`p-2 rounded ${paymentAdvice.color} border border-opacity-30`}>
          <div className="flex items-center gap-2">
            <span>{paymentAdvice.icon}</span>
            <p className="text-sm font-semibold">{paymentAdvice.label}</p>
          </div>
        </div>
      )}

      {/* Specializations */}
      {contractor?.specializations && contractor.specializations.length > 0 && (
        <div className="flex flex-wrap gap-1 mt-3">
          {contractor.specializations.map((spec, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {spec}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
}
