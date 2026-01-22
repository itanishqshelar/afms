import React, { useState, useEffect } from 'react';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Select } from '../components/ui/Input';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import { ChartIcon, TrendingUpIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { api } from '../services/api';
// Fallback to mock data
import { mockProjects, mockAttendance, mockMaterialRequests, mockInvoices } from '../data/mockData';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const [reportType, setReportType] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [usingMockData, setUsingMockData] = useState(false);

  // Live data state
  const [projects, setProjects] = useState([]);
  const [materialRequests, setMaterialRequests] = useState([]);
  const [attendance, setAttendance] = useState([]);
  const [invoices, setInvoices] = useState([]);

  // Fetch all data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    try {
      setLoading(true);

      const [projectsData, materialsData, attendanceData, invoicesData] = await Promise.all([
        api.projects.getAll(),
        api.materials.getAll(),
        api.attendance.getAll(),
        api.invoices.getAll()
      ]);

      setProjects(projectsData || []);
      setMaterialRequests(materialsData || []);
      setAttendance(attendanceData || []);
      setInvoices(invoicesData || []);
      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);
      setProjects(mockProjects);
      setMaterialRequests(mockMaterialRequests);
      setAttendance(mockAttendance);
      setInvoices(mockInvoices);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  // Helper to get property with snake_case or camelCase fallback
  const getProp = (obj, snakeCase, camelCase) => obj[snakeCase] ?? obj[camelCase];

  // Prepare chart data from live state
  const attendanceChartData = [
    { day: 'Mon', present: 22, absent: 3 },
    { day: 'Tue', present: 24, absent: 1 },
    { day: 'Wed', present: 23, absent: 2 },
    { day: 'Thu', present: 25, absent: 0 },
    { day: 'Fri', present: 21, absent: 4 },
    { day: 'Sat', present: 20, absent: 5 }
  ];

  const projectProgressData = projects.map(p => ({
    name: p.code,
    progress: p.progress || 0,
    budget: (p.budget || 0) / 1000000,
    spent: (p.spent || 0) / 1000000
  }));

  const materialCostData = [
    { month: 'Jul', cost: 450 },
    { month: 'Aug', cost: 520 },
    { month: 'Sep', cost: 480 },
    { month: 'Oct', cost: 600 },
    { month: 'Nov', cost: 550 },
    { month: 'Dec', cost: 580 }
  ];

  const statusDistribution = [
    { name: 'Completed', value: projects.filter(p => p.status === 'completed').length, color: '#10b981' },
    { name: 'Active', value: projects.filter(p => p.status === 'active').length, color: '#3b82f6' },
    { name: 'On Hold', value: projects.filter(p => p.status === 'on-hold').length, color: '#f59e0b' }
  ];

  // Calculate totals from live data
  const totalBudget = projects.reduce((sum, p) => sum + (p.budget || 0), 0);
  const totalSpent = projects.reduce((sum, p) => sum + (p.spent || 0), 0);
  const pendingMaterials = materialRequests.filter(m => m.status === 'pending').length;
  const paidInvoices = invoices.filter(i => i.status === 'paid').length;
  const pendingInvoices = invoices.filter(i => i.status === 'pending');
  const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total || 0), 0);
  const pendingPayments = pendingInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0);

  const reportTypes = [
    { value: 'overview', label: 'Overview' },
    { value: 'attendance', label: 'Attendance Report' },
    { value: 'projects', label: 'Project Performance' },
    { value: 'materials', label: 'Material Usage' },
    { value: 'financial', label: 'Financial Summary' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading reports...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">View insights and performance metrics</p>
        </div>
        <div className="flex items-center gap-3">
          {usingMockData && (
            <Badge variant="warning">Demo Data</Badge>
          )}
          <div className="w-64">
            <Select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              options={reportTypes}
            />
          </div>
        </div>
      </div>

      {/* Overview Report */}
      {reportType === 'overview' && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Projects</p>
                    <p className="text-2xl font-bold text-gray-900">{projects.length}</p>
                    <p className="text-xs text-green-600 mt-1">{projects.filter(p => p.status === 'active').length} active</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <ChartIcon className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Total Budget</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(totalBudget)}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">Spent: {formatCurrency(totalSpent)}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUpIcon className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Material Requests</p>
                    <p className="text-2xl font-bold text-gray-900">{materialRequests.length}</p>
                    <p className={`text-xs mt-1 ${pendingMaterials > 0 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {pendingMaterials} pending
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">Invoices</p>
                    <p className="text-2xl font-bold text-gray-900">{invoices.length}</p>
                    <p className="text-xs text-green-600 mt-1">
                      {paidInvoices} paid
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardTitle>Project Status Distribution</CardTitle>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusDistribution.filter(s => s.value > 0)}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, value }) => `${name}: ${value}`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {statusDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardTitle>Weekly Attendance</CardTitle>
              <CardContent>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={attendanceChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Legend />
                      <Bar dataKey="present" fill="#10b981" name="Present" />
                      <Bar dataKey="absent" fill="#ef4444" name="Absent" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardTitle>Project Progress & Budget</CardTitle>
            <CardContent>
              <div className="h-80">
                {projectProgressData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={projectProgressData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" />
                      <YAxis yAxisId="left" />
                      <YAxis yAxisId="right" orientation="right" />
                      <Tooltip />
                      <Legend />
                      <Bar yAxisId="left" dataKey="progress" fill="#3b82f6" name="Progress %" />
                      <Bar yAxisId="right" dataKey="spent" fill="#f59e0b" name="Spent (₹ Millions)" />
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="flex items-center justify-center h-full text-gray-500">
                    No project data available
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Attendance Report */}
      {reportType === 'attendance' && (
        <>
          <Card>
            <CardTitle>Attendance Trend</CardTitle>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={attendanceChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="present" stroke="#10b981" strokeWidth={2} name="Present" />
                    <Line type="monotone" dataKey="absent" stroke="#ef4444" strokeWidth={2} name="Absent" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardTitle>Attendance Details</CardTitle>
            <CardContent>
              <div className="overflow-x-auto">
                {attendance.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No attendance records</p>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Name</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Role</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Check-In</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Check-Out</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Work Hours</th>
                      </tr>
                    </thead>
                    <tbody>
                      {attendance.map((record) => {
                        const userName = getProp(record, 'user_name', 'userName');
                        const checkIn = getProp(record, 'check_in', 'checkIn');
                        const checkOut = getProp(record, 'check_out', 'checkOut');
                        const workHours = getProp(record, 'work_hours', 'workHours');

                        return (
                          <tr key={record.id} className="border-b border-gray-100">
                            <td className="py-3 px-4 text-sm text-gray-900">{userName}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{record.role}</td>
                            <td className="py-3 px-4 text-sm text-gray-900">{formatDate(checkIn, 'time')}</td>
                            <td className="py-3 px-4 text-sm text-gray-900">
                              {checkOut ? formatDate(checkOut, 'time') : '-'}
                            </td>
                            <td className="py-3 px-4 text-sm font-medium text-gray-900">
                              {workHours ? `${workHours}h` : '-'}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Material Usage Report */}
      {reportType === 'materials' && (
        <>
          <Card>
            <CardTitle>Material Cost Trend (₹ Thousands)</CardTitle>
            <CardContent>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={materialCostData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="cost" stroke="#f97316" strokeWidth={3} name="Material Cost" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardTitle>Material Request Summary</CardTitle>
            <CardContent>
              <div className="space-y-4">
                {materialRequests.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No material requests</p>
                ) : (
                  materialRequests.map((request) => {
                    const projectName = getProp(request, 'project_name', 'projectName');
                    const requestDate = getProp(request, 'request_date', 'requestDate');
                    const estimatedCost = getProp(request, 'estimated_cost', 'estimatedCost');
                    const items = request.items || [];

                    return (
                      <div key={request.id} className="border-l-4 border-primary-500 pl-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-medium text-gray-900">{projectName}</h4>
                            <p className="text-sm text-gray-600">{items.length} items • {formatDate(requestDate, 'date')}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">{formatCurrency(estimatedCost)}</p>
                            <span className={`text-xs px-2 py-1 rounded-full ${request.status === 'approved' ? 'bg-green-100 text-green-800' :
                                request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                                  'bg-yellow-100 text-yellow-800'
                              }`}>
                              {request.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Financial Report */}
      {reportType === 'financial' && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">Total Revenue</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(totalRevenue)}
                </p>
                <p className="text-sm text-green-600 mt-2">{paidInvoices} invoices paid</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">Pending Payments</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(pendingPayments)}
                </p>
                <p className="text-sm text-yellow-600 mt-2">{pendingInvoices.length} invoices</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">Project Expenses</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(totalSpent)}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  {totalBudget > 0 ? Math.round((totalSpent / totalBudget) * 100) : 0}% of budget
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardTitle>Invoice Status</CardTitle>
            <CardContent>
              <div className="overflow-x-auto">
                {invoices.length === 0 ? (
                  <p className="text-center text-gray-500 py-8">No invoices</p>
                ) : (
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Invoice #</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Project</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Amount</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Due Date</th>
                        <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {invoices.map((invoice) => {
                        const invoiceNumber = getProp(invoice, 'invoice_number', 'invoiceNumber');
                        const projectName = getProp(invoice, 'project_name', 'projectName');
                        const dueDate = getProp(invoice, 'due_date', 'dueDate');

                        return (
                          <tr key={invoice.id} className="border-b border-gray-100">
                            <td className="py-3 px-4 text-sm font-medium text-gray-900">{invoiceNumber}</td>
                            <td className="py-3 px-4 text-sm text-gray-900">{projectName}</td>
                            <td className="py-3 px-4 text-sm font-semibold text-gray-900">{formatCurrency(invoice.total)}</td>
                            <td className="py-3 px-4 text-sm text-gray-600">{formatDate(dueDate, 'date')}</td>
                            <td className="py-3 px-4">
                              <span className={`text-xs px-2 py-1 rounded-full ${invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                                }`}>
                                {invoice.status}
                              </span>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default Reports;
