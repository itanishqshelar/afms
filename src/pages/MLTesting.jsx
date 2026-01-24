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
                    ${activeTab === tab.id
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
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-green-400" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-green-800">ML Analytics Active</h3>
              <p className="mt-1 text-sm text-green-700">
                Real-time predictions using trained models on 200k+ samples. Features: resource availability, weather risk, dependencies, usage deviation, and more.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MLTesting;
