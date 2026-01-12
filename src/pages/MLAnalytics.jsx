import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import DelayRiskPredictor from '../components/ml/DelayRiskPredictor';
import MaterialAnomalyDetector from '../components/ml/MaterialAnomalyDetector';

const MLAnalytics = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('delay');

  const tabs = [
    { 
      id: 'delay', 
      label: 'Delay Risk Predictor', 
      icon: '⚠️',
      description: 'Predict project delays before they happen',
      color: 'bg-blue-500'
    },
    { 
      id: 'material', 
      label: 'Material Anomaly Detector', 
      icon: '📦',
      description: 'Detect suspicious material usage patterns',
      color: 'bg-orange-500'
    }
  ];

  const currentTab = tabs.find(tab => tab.id === activeTab);

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          ML Analytics Dashboard
        </h1>
        <p className="text-gray-600 mt-1">
          AI-powered insights for construction project management
        </p>
      </div>

      {/* Info Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card hover>
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">⚠️</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">Delay Risk Prediction</h3>
                <p className="text-sm text-gray-600">
                  Uses Random Forest algorithm to analyze project progress, attendance, and material status to predict delay risks.
                </p>
                <div className="mt-2">
                  <Badge variant="info">Supervised Learning</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card hover>
          <CardContent>
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center flex-shrink-0">
                <span className="text-2xl">📦</span>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 mb-1">Material Anomaly Detection</h3>
                <p className="text-sm text-gray-600">
                  Uses Isolation Forest to identify unusual material consumption patterns and potential theft or wastage.
                </p>
                <div className="mt-2">
                  <Badge variant="warning">Unsupervised Learning</Badge>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main ML Interface Card */}
      <Card>
        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex -mb-px">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`
                  flex-1 py-4 px-6 text-center font-medium text-sm transition-colors border-b-2
                  ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600 bg-primary-50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }
                `}
              >
                <div className="flex items-center justify-center gap-2">
                  <span className="text-xl">{tab.icon}</span>
                  <span>{tab.label}</span>
                </div>
              </button>
            ))}
          </nav>
        </div>

        {/* Tab Content */}
        <CardContent>
          {/* Active Tab Header */}
          <div className="mb-6 pb-4 border-b border-gray-200">
            <div className="flex items-center gap-3">
              <div className={`${currentTab.color} p-2 rounded-lg`}>
                <span className="text-2xl">{currentTab.icon}</span>
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{currentTab.label}</h2>
                <p className="text-sm text-gray-600">{currentTab.description}</p>
              </div>
            </div>
          </div>

          {/* ML Component */}
          <div>
            {activeTab === 'delay' && <DelayRiskPredictor />}
            {activeTab === 'material' && <MaterialAnomalyDetector />}
          </div>
        </CardContent>
      </Card>

      {/* Business Value Section */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent>
            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Proactive Management</h3>
              <p className="text-sm text-gray-600">
                Identify risks early and take corrective action before delays occur
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Cost Savings</h3>
              <p className="text-sm text-gray-600">
                Reduce material theft and wastage through anomaly detection
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent>
            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">Data-Driven Decisions</h3>
              <p className="text-sm text-gray-600">
                Make informed decisions based on AI-powered analytics
              </p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Info Banner */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1">
            <h3 className="text-sm font-medium text-blue-800">ML Models Information</h3>
            <p className="mt-1 text-sm text-blue-700">
              These models are trained on construction site data and provide real-time predictions. 
              For best results, ensure all input fields are filled accurately with current project data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MLAnalytics;
