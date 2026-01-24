import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Loader } from '../ui/Loader';
import { mlAnalyticsApi } from '../../services/api';

const MaterialAnomalyDetector = () => {
  const [loading, setLoading] = useState(true);
  const [results, setResults] = useState([]);
  const [error, setError] = useState(null);

  // Auto-fetch material anomaly analysis on component mount
  useEffect(() => {
    fetchMaterialAnomalyAnalysis();
  }, []);

  const fetchMaterialAnomalyAnalysis = async () => {
    setLoading(true);
    setError(null);
    try {
      const analysis = await mlAnalyticsApi.getMaterialAnomalyAnalysis();
      setResults(analysis);
    } catch (err) {
      console.error('Error fetching material anomaly analysis:', err);
      setError('Failed to load material anomaly analysis. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card className="text-center py-12">
        <Loader className="mx-auto mb-4" />
        <p className="text-gray-600">Analyzing material usage patterns...</p>
        <p className="text-sm text-gray-500 mt-2">Detecting anomalies in material consumption</p>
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
            onClick={fetchMaterialAnomalyAnalysis}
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
          <span className="text-3xl">📦</span>
        </div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">No Material Data</h3>
        <p className="text-gray-600">There are no material requests to analyze for anomalies.</p>
      </Card>
    );
  }

  // Calculate summary stats
  const suspiciousCount = results.filter(r => r.status === 'SUSPICIOUS').length;
  const normalCount = results.filter(r => r.status === 'NORMAL').length;
  const totalProjects = results.length;

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-red-600">{suspiciousCount}</p>
          <p className="text-sm text-red-700">Suspicious</p>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-green-600">{normalCount}</p>
          <p className="text-sm text-green-700">Normal</p>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
          <p className="text-3xl font-bold text-blue-600">{totalProjects}</p>
          <p className="text-sm text-blue-700">Projects Analyzed</p>
        </div>
      </div>

      {/* Alert Banner if suspicious activities found */}
      {suspiciousCount > 0 && (
        <div className="bg-red-100 border border-red-300 rounded-lg p-4 flex items-start gap-3">
          <span className="text-2xl">⚠️</span>
          <div>
            <h4 className="font-semibold text-red-800">Anomalies Detected</h4>
            <p className="text-sm text-red-700">
              {suspiciousCount} project(s) show suspicious material usage patterns that may indicate theft, wastage, or data entry errors.
            </p>
          </div>
        </div>
      )}

      {/* Project Analysis Results */}
      <div className="space-y-4">
        {results.map((result) => (
          <Card
            key={result.project_id}
            className={`border-l-4 ${result.status === 'SUSPICIOUS'
              ? 'border-l-red-500 bg-red-50'
              : 'border-l-green-500 bg-green-50'
              }`}
          >
            <div className="p-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{result.project_name}</h3>
                  <p className="text-sm text-gray-500">Material Anomaly Analysis</p>
                </div>
                <div className="text-right">
                  <Badge
                    variant={result.status === 'SUSPICIOUS' ? 'danger' : 'success'}
                    className="text-base px-4 py-1"
                  >
                    {result.status}
                  </Badge>
                  <p className="text-sm text-gray-500 mt-1">
                    {result.confidence}% confidence
                  </p>
                </div>
              </div>

              {/* Anomaly Score Bar */}
              <div className="mb-4">
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">Anomaly Score</span>
                  <span className="font-semibold">{result.anomaly_score}/10</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full ${result.status === 'SUSPICIOUS' ? 'bg-red-500' : 'bg-green-500'
                      }`}
                    style={{ width: `${result.anomaly_score * 10}%` }}
                  />
                </div>
              </div>

              {/* Issues Found */}
              {result.issues && result.issues.length > 0 && (
                <div className="mb-4 p-3 bg-red-100 rounded-lg">
                  <h4 className="font-semibold text-red-800 mb-2 text-sm">⚠️ Issues Detected</h4>
                  <ul className="text-sm text-red-700 space-y-1">
                    {result.issues.map((issue, idx) => (
                      <li key={idx}>• {issue}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* ML Feature Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-4">
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Expected Usage</p>
                  <p className="text-lg font-semibold text-gray-900">{result.metrics.expected_usage || 0}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Actual Usage</p>
                  <p className="text-lg font-semibold text-gray-900">{result.metrics.actual_usage || 0}</p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Usage Deviation</p>
                  <p className={`text-lg font-semibold ${(result.metrics.usage_deviation || 0) > 80 ? 'text-red-600' : 'text-gray-900'}`}>
                    {result.metrics.usage_deviation || 0}%
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Temperature</p>
                  <p className={`text-lg font-semibold ${(result.metrics.temperature > 40 || result.metrics.temperature < 5) ? 'text-orange-600' : 'text-gray-900'}`}>
                    {result.metrics.temperature || 25}°C
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Machine Load</p>
                  <p className={`text-lg font-semibold ${result.metrics.machine_load > 1.2 ? 'text-orange-600' : 'text-gray-900'}`}>
                    {result.metrics.machine_load || '0.50'}
                  </p>
                </div>
                <div className="p-3 bg-white rounded-lg border">
                  <p className="text-xs text-gray-500">Operator Exp. (yrs)</p>
                  <p className={`text-lg font-semibold ${result.metrics.operator_experience < 5 ? 'text-yellow-600' : 'text-gray-900'}`}>
                    {result.metrics.operator_experience || 0}
                  </p>
                </div>
              </div>

              {/* Additional Metrics */}
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3 text-sm">
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Total Issued</p>
                  <p className="font-semibold">{result.metrics.total_issued}</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Pending</p>
                  <p className="font-semibold text-orange-600">{result.metrics.pending_count}</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Approved</p>
                  <p className="font-semibold text-green-600">{result.metrics.approved_count}</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Efficiency</p>
                  <p className="font-semibold">{result.metrics.usage_efficiency}%</p>
                </div>
                <div className="text-center p-2 bg-white rounded border">
                  <p className="text-gray-500">Workers</p>
                  <p className="font-semibold">{result.metrics.worker_count}</p>
                </div>
              </div>

              {/* Status Summary */}
              {result.status === 'NORMAL' && (
                <div className="mt-4 p-3 bg-green-100 rounded-lg">
                  <p className="text-sm text-green-800 flex items-center">
                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                    </svg>
                    Material usage patterns appear normal for this project.
                  </p>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Refresh Button */}
      <div className="text-center">
        <button
          onClick={fetchMaterialAnomalyAnalysis}
          className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-sm"
        >
          🔄 Refresh Analysis
        </button>
      </div>
    </div>
  );
};

export default MaterialAnomalyDetector;
