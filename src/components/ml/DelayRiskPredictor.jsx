import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Loader } from '../ui/Loader';

const DelayRiskPredictor = () => {
  const [formData, setFormData] = useState({
    planned_progress: '',
    actual_progress: '',
    attendance_rate: '',
    days_since_last_dpr: '',
    pending_materials: '',
    delay_days_so_far: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  // Handle input changes
  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: null
      }));
    }
  };

  // Validate form inputs
  const validateForm = () => {
    const newErrors = {};

    // Validate planned_progress (0-100)
    if (!formData.planned_progress || formData.planned_progress < 0 || formData.planned_progress > 100) {
      newErrors.planned_progress = 'Must be between 0 and 100';
    }

    // Validate actual_progress (0-100)
    if (!formData.actual_progress || formData.actual_progress < 0 || formData.actual_progress > 100) {
      newErrors.actual_progress = 'Must be between 0 and 100';
    }

    // Validate attendance_rate (0-100)
    if (!formData.attendance_rate || formData.attendance_rate < 0 || formData.attendance_rate > 100) {
      newErrors.attendance_rate = 'Must be between 0 and 100';
    }

    // Validate days_since_last_dpr
    if (!formData.days_since_last_dpr || formData.days_since_last_dpr < 0) {
      newErrors.days_since_last_dpr = 'Must be a positive number';
    }

    // Validate pending_materials
    if (!formData.pending_materials || formData.pending_materials < 0) {
      newErrors.pending_materials = 'Must be a positive number';
    }

    // Validate delay_days_so_far
    if (!formData.delay_days_so_far || formData.delay_days_so_far < 0) {
      newErrors.delay_days_so_far = 'Must be a positive number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Real API call to predict delay risk
  const predictDelayRisk = async (data) => {
    const response = await fetch('http://localhost:8000/predict/delay-risk', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    
    if (!response.ok) {
      throw new Error('Prediction failed');
    }
    
    return await response.json();
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setResult(null);

    try {
      // Convert string values to numbers
      const numericData = {
        planned_progress: parseFloat(formData.planned_progress),
        actual_progress: parseFloat(formData.actual_progress),
        attendance_rate: parseFloat(formData.attendance_rate),
        days_since_last_dpr: parseInt(formData.days_since_last_dpr),
        pending_materials: parseInt(formData.pending_materials),
        delay_days_so_far: parseInt(formData.delay_days_so_far)
      };

      const prediction = await predictDelayRisk(numericData);
      setResult(prediction);
    } catch (error) {
      console.error('Prediction error:', error);
      setErrors({ submit: 'Failed to get prediction. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  // Get badge variant based on risk level
  const getRiskBadgeVariant = (level) => {
    switch (level) {
      case 'HIGH':
        return 'danger';
      case 'MEDIUM':
        return 'warning';
      case 'LOW':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <div className="space-y-6">
      {/* Input Form */}
      <Card>
        <CardHeader>
          <CardTitle>Project Delay Risk Assessment</CardTitle>
          <p className="text-sm text-gray-600 mt-1">
            Enter project metrics to predict the likelihood of delays
          </p>
        </CardHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Planned Progress (%)"
              type="number"
              name="planned_progress"
              value={formData.planned_progress}
              onChange={handleChange}
              placeholder="0-100"
              required
              min="0"
              max="100"
              step="0.1"
              error={errors.planned_progress}
            />

            <Input
              label="Actual Progress (%)"
              type="number"
              name="actual_progress"
              value={formData.actual_progress}
              onChange={handleChange}
              placeholder="0-100"
              required
              min="0"
              max="100"
              step="0.1"
              error={errors.actual_progress}
            />

            <Input
              label="Attendance Rate (%)"
              type="number"
              name="attendance_rate"
              value={formData.attendance_rate}
              onChange={handleChange}
              placeholder="0-100"
              required
              min="0"
              max="100"
              step="0.1"
              error={errors.attendance_rate}
            />

            <Input
              label="Days Since Last DPR"
              type="number"
              name="days_since_last_dpr"
              value={formData.days_since_last_dpr}
              onChange={handleChange}
              placeholder="Enter days"
              required
              min="0"
              error={errors.days_since_last_dpr}
            />

            <Input
              label="Pending Materials (Count)"
              type="number"
              name="pending_materials"
              value={formData.pending_materials}
              onChange={handleChange}
              placeholder="Enter count"
              required
              min="0"
              error={errors.pending_materials}
            />

            <Input
              label="Delay Days So Far"
              type="number"
              name="delay_days_so_far"
              value={formData.delay_days_so_far}
              onChange={handleChange}
              placeholder="Enter days"
              required
              min="0"
              error={errors.delay_days_so_far}
            />
          </div>

          {errors.submit && (
            <div className="text-red-600 text-sm">{errors.submit}</div>
          )}

          <div className="flex justify-end">
            <Button
              type="submit"
              disabled={loading}
              className="min-w-[150px]"
            >
              {loading ? 'Analyzing...' : 'Predict Risk'}
            </Button>
          </div>
        </form>
      </Card>

      {/* Loading State */}
      {loading && (
        <Card className="text-center py-8">
          <Loader className="mx-auto mb-3" />
          <p className="text-gray-600">Analyzing project data...</p>
        </Card>
      )}

      {/* Results */}
      {result && !loading && (
        <Card className="border-l-4 border-l-blue-500">
          <CardHeader>
            <CardTitle>Prediction Results</CardTitle>
          </CardHeader>

          <div className="space-y-4">
            {/* Risk Level */}
            <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div>
                <p className="text-sm text-gray-600 mb-1">Delay Risk Level</p>
                <Badge
                  variant={getRiskBadgeVariant(result.risk_level)}
                  className="text-base px-4 py-1"
                >
                  {result.risk_level}
                </Badge>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-600 mb-1">Confidence</p>
                <p className="text-2xl font-bold text-gray-900">
                  {result.confidence}%
                </p>
              </div>
            </div>

            {/* Key Factors */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-3">Key Factors</h4>
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600">Progress Gap</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.progress_gap.toFixed(1)}%
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600">Attendance Rate</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.attendance_rate}%
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600">Pending Materials</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.pending_materials}
                  </p>
                </div>
                <div className="p-3 bg-gray-50 rounded">
                  <p className="text-xs text-gray-600">Existing Delays</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.delay_days} days
                  </p>
                </div>
              </div>
            </div>

            {/* Recommendations */}
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-900 mb-2 flex items-center">
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                </svg>
                Recommendations
              </h4>
              <ul className="text-sm text-blue-800 space-y-1 ml-7">
                {result.risk_level === 'HIGH' && (
                  <>
                    <li>• Immediate action required to prevent further delays</li>
                    <li>• Review resource allocation and material procurement</li>
                    <li>• Schedule urgent project review meeting</li>
                  </>
                )}
                {result.risk_level === 'MEDIUM' && (
                  <>
                    <li>• Monitor progress closely over the next week</li>
                    <li>• Address pending material requirements</li>
                    <li>• Ensure regular DPR updates</li>
                  </>
                )}
                {result.risk_level === 'LOW' && (
                  <>
                    <li>• Project is on track, maintain current pace</li>
                    <li>• Continue regular monitoring and reporting</li>
                    <li>• Keep up the good work!</li>
                  </>
                )}
              </ul>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default DelayRiskPredictor;
