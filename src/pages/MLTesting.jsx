import React, { useState } from 'react';
import DelayRiskPredictor from '../components/ml/DelayRiskPredictor';
import MaterialAnomalyDetector from '../components/ml/MaterialAnomalyDetector';

const MLTesting = () => {
  const [activeTab, setActiveTab] = useState('delay');

  const tabs = [
    { id: 'delay', label: 'Delay Risk Predictor', icon: '⚠️' },
    { id: 'material', label: 'Material Anomaly Detector', icon: '📦' }
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            ML Model Testing Dashboard
          </h1>
          <p className="text-gray-600">
            Test and validate machine learning predictions for construction field management
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow-sm mb-6">
          <div className="border-b border-gray-200">
            <nav className="flex -mb-px">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    flex-1 py-4 px-6 text-center font-medium text-sm transition-colors
                    ${
                      activeTab === tab.id
                        ? 'border-b-2 border-blue-500 text-blue-600'
                        : 'text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <span className="mr-2">{tab.icon}</span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'delay' && <DelayRiskPredictor />}
            {activeTab === 'material' && <MaterialAnomalyDetector />}
          </div>
        </div>

        {/* Info Banner */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-blue-800">Demo Mode</h3>
              <p className="mt-1 text-sm text-blue-700">
                Currently using mock predictions. Backend ML models will be integrated in production.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MLTesting;
