import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Loader } from '../ui/Loader';
import { mlAnalyticsApi } from '../../services/api';

const DelayRiskPredictor = () => {
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  // Auto-fetch delay risk analysis on component mount
  useEffect(() => {
    fetchDelayRiskAnalysis();
  }, []);

  const fetchDelayRiskAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await mlAnalyticsApi.getDelayRiskAnalysis();
      setResults(analysis);
    } catch (err) {
      console.error('Error fetching delay risk analysis:', err);
      setError('Failed to load delay risk analysis. Please try again.');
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

  // Get risk level color classes
  const getRiskColorClasses = (level) => {
    switch (level) {
      case 'HIGH':
        return 'border-l-red-500 bg-red-50';
      case 'MEDIUM':
        return 'border-l-yellow-500 bg-yellow-50';
      case 'LOW':
        return 'border-l-green-500 bg-green-50';
      default:
        return 'border-l-gray-500 bg-gray-50';
    }
  };

  // Get recommendations based on risk level
  const getRecommendations = (result) => {
    if (result.risk_level === 'HIGH') {
      return [
        'Immediate action required to prevent further delays',
        'Review resource allocation and material procurement',
        'Schedule urgent project review meeting'
      ];
    } else if (result.risk_level === 'MEDIUM') {
      return [
        'Monitor progress closely over the next week',
        'Address pending material requirements',
        'Ensure regular DPR updates'
      ];
    } else {
      return [
        'Project is on track, maintain current pace',
        'Continue regular monitoring and reporting'
      ];
    }
  };

  if (loading) {
    return (
      <Card className="text-center py-12">
        <Loader className="mx-auto mb-4" />
        <p className="text-gray-600">Analyzing project data...</p>
        <p className="text-sm text-gray-500 mt-2">Fetching projects, tasks, attendance, and materials data</p>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="border-l-4 border-l-red-500">
        <CardHeader>
          <CardTitle className="text-red-600">Analysis Error</CardTitle>
        </CardHeader>
        <div className="p-4">
          <p className="text-gray-600">{error}</p>
          <button
            onClick={fetchDelayRiskAnalysis}
            className="mt-4 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 transition-colors"
          >
            Retry Analysis
          </button>
        </div>
      </Card>
    );
  }

  if (results.length === 0) {
    return (
      <Card className="text-center py-12">
        <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <span className="text-3xl">📊</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Active Projects</h3>
        <p className="text-gray-600">There are no active projects to analyze for delay risk.</p>
      </Card>
    );
  }

  // Calculate summary stats
  const highRiskCount = results.filter(r => r.risk_level === 'HIGH').length;
  const mediumRiskCount = results.filter(r => r.risk_level === 'MEDIUM').length;
  const lowRiskCount = results.filter(r => r.risk_level === 'LOW').length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{highRiskCount}</p>
          <p className="text-sm text-red-700">High Risk</p>
        </div>
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-yellow-600">{mediumRiskCount}</p>
          <p className="text-sm text-yellow-700">Medium Risk</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-green-600">{lowRiskCount}</p>
          <p className="text-sm text-green-700">Low Risk</p>
        </div>
      </div>

      {/* Project Analysis Results */}
      <div className="space-y-4">
        {results.map((result) => (
          <Card
            key={result.project_id}
            className={`border-l-4 ${getRiskColorClasses(result.risk_level)}`}
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{result.project_name}</h3>
                  <p className="text-sm text-gray-500">Delay Risk Assessment</p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={getRiskBadgeVariant(result.risk_level)}
                    className="text-base px-4 py-1"
                  >
                    {result.risk_level} RISK
                  </Badge>
                  <p className="text-sm text-gray-500 mt-1">
                    {result.confidence}% confidence
                  </p>
                </div>
              </div>

              {/* Risk Score Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Risk Score</span>
                  <span className="font-semibold">{result.risk_score}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${result.risk_level === 'HIGH' ? 'bg-red-500' :
                      result.risk_level === 'MEDIUM' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}
                    style={{ width: `${result.risk_score}%` }}
                  />
                </div>
              </div>

              {/* Key Factors Grid - ML Features */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Progress Gap</p>
                  <p className={`text-lg font-semibold ${result.factors.progress_gap > 15 ? 'text-red-600' : 'text-gray-900'}`}>
                    {result.factors.progress_gap > 0 ? '+' : ''}{result.factors.progress_gap}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Resource Availability</p>
                  <p className={`text-lg font-semibold ${result.factors.resource_availability < 60 ? 'text-orange-600' : 'text-gray-900'}`}>
                    {result.factors.resource_availability || result.factors.attendance_rate}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Weather Risk</p>
                  <p className={`text-lg font-semibold ${result.factors.weather_risk_index > 60 ? 'text-orange-600' : 'text-gray-900'}`}>
                    {result.factors.weather_risk_index || 30}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Dependencies</p>
                  <p className={`text-lg font-semibold ${result.factors.dependency_count >= 5 ? 'text-red-600' : 'text-gray-900'}`}>
                    {result.factors.dependency_count || 0}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Planned Duration</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.planned_duration || 90} days
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Actual Progress</p>
                  <p className="text-lg font-semibold text-gray-900">
                    {result.factors.actual_progress}%
                  </p>
                </div>
              </div>

              {/* Additional Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-4 text-sm">
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Workers</p>
                  <p className="font-semibold">{result.factors.worker_count}</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Delay Days</p>
                  <p className={`font-semibold ${result.factors.delay_days > 0 ? 'text-red-600' : ''}`}>{result.factors.delay_days}</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Expected Progress</p>
                  <p className="font-semibold">{result.factors.expected_progress || result.factors.actual_progress}%</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Days Since DPR</p>
                  <p className={`font-semibold ${result.factors.days_since_last_dpr > 3 ? 'text-orange-600' : ''}`}>
                    {result.factors.days_since_last_dpr}
                  </p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Pending Materials</p>
                  <p className={`font-semibold ${result.factors.pending_materials > 3 ? 'text-orange-600' : ''}`}>
                    {result.factors.pending_materials}
                  </p>
                </div>
              </div>

              {/* Recommendations */}
              <div className="p-3 bg-blue-50 rounded-lg">
                <h4 className="font-semibold text-blue-900 mb-2 flex items-center text-sm">
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  Recommendations
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  {getRecommendations(result).map((rec, idx) => (
                    <li key={idx}>• {rec}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Refresh Button */}
      <div className="text-center">
        <button
          onClick={fetchDelayRiskAnalysis}
          className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
        >
          🔄 Refresh Analysis
        </button>
      </div>
    </div>
  );
};

export default DelayRiskPredictor;
