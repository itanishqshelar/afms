import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './components/context/AuthContext';
import { NetworkProvider } from './components/context/NetworkContext';
import { LanguageProvider } from './components/context/LanguageContext';
import { ProtectedRoute } from './components/layout/ProtectedRoute';
import Layout from './components/layout/Layout';

// Pages
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Attendance from './pages/Attendance';
import SiteMap from './pages/SiteMap';
import DPR from './pages/DPR';
import Materials from './pages/Materials';
import Projects from './pages/Projects';
import Invoices from './pages/Invoices';
import Reports from './pages/Reports';
import MLTesting from './pages/MLTesting';
import MLAnalytics from './pages/MLAnalytics';
import Inventory from './pages/Inventory';
import Workers from './pages/Workers';
import FlatInventory from './pages/FlatInventory';

function App() {
  return (
    <LanguageProvider>
      <BrowserRouter>
        <AuthProvider>
          <NetworkProvider>
            <Routes>
              {/* Public Routes */}
              <Route path="/login" element={<Login />} />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <ProtectedRoute>
                    <Layout>
                      <Dashboard />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/attendance"
                element={
                  <ProtectedRoute allowedRoles={['Project Manager']}>
                    <Layout>
                      <Attendance />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/workers"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer', 'Project Manager']}>
                    <Layout>
                      <Workers />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/site-map"
                element={
                  <ProtectedRoute allowedRoles={['Project Manager', 'Owner']}>
                    <Layout>
                      <SiteMap />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/dpr"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer']}>
                    <Layout>
                      <DPR />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/materials"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer', 'Project Manager', 'Accounts']}>
                    <Layout>
                      <Materials />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/inventory"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer', 'Project Manager', 'Accounts']}>
                    <Layout>
                      <Inventory />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/projects"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer', 'Project Manager', 'Owner']}>
                    <Layout>
                      <Projects />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/flat-inventory"
                element={
                  <ProtectedRoute allowedRoles={['Project Manager', 'Owner']}>
                    <Layout>
                      <FlatInventory />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/invoices"
                element={
                  <ProtectedRoute allowedRoles={['Accounts', 'Project Manager', 'Owner']}>
                    <Layout>
                      <Invoices />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/reports"
                element={
                  <ProtectedRoute allowedRoles={['Project Manager', 'Owner', 'Accounts']}>
                    <Layout>
                      <Reports />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ml-analytics"
                element={
                  <ProtectedRoute allowedRoles={['Project Manager', 'Accounts', 'Owner']}>
                    <Layout>
                      <MLAnalytics />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              <Route
                path="/ml-testing"
                element={
                  <ProtectedRoute allowedRoles={['Site Engineer', 'Project Manager', 'Owner']}>
                    <Layout>
                      <MLTesting />
                    </Layout>
                  </ProtectedRoute>
                }
              />

              {/* ML Testing Demo Route (without authentication for judges) */}
              <Route path="/ml-demo" element={<MLTesting />} />

              {/* Default Redirect */}
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </NetworkProvider>
        </AuthProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}

export default App;
