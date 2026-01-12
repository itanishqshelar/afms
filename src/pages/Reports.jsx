import React, { useState } from 'react';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Select } from '../components/ui/Input';
import { ChartIcon, TrendingUpIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { mockProjects, mockAttendance, mockMaterialRequests, mockInvoices } from '../data/mockData';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Reports = () => {
  const [reportType, setReportType] = useState('overview');

  // Prepare chart data
  const attendanceData = [
    { day: 'Mon', present: 22, absent: 3 },
    { day: 'Tue', present: 24, absent: 1 },
    { day: 'Wed', present: 23, absent: 2 },
    { day: 'Thu', present: 25, absent: 0 },
    { day: 'Fri', present: 21, absent: 4 },
    { day: 'Sat', present: 20, absent: 5 }
  ];

  const projectProgressData = mockProjects.map(p => ({
    name: p.code,
    progress: p.progress,
    budget: p.budget / 1000000,
    spent: p.spent / 1000000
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
    { name: 'Completed', value: mockProjects.filter(p => p.status === 'completed').length, color: '#10b981' },
    { name: 'Active', value: mockProjects.filter(p => p.status === 'active').length, color: '#3b82f6' },
    { name: 'Pending', value: mockProjects.filter(p => p.status === 'pending')?.length || 0, color: '#f59e0b' }
  ];

  const COLORS = ['#10b981', '#3b82f6', '#f59e0b', '#ef4444'];

  const reportTypes = [
    { value: 'overview', label: 'Overview' },
    { value: 'attendance', label: 'Attendance Report' },
    { value: 'projects', label: 'Project Performance' },
    { value: 'materials', label: 'Material Usage' },
    { value: 'financial', label: 'Financial Summary' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="text-gray-600 mt-1">View insights and performance metrics</p>
        </div>
        <div className="w-64">
          <Select
            value={reportType}
            onChange={(e) => setReportType(e.target.value)}
            options={reportTypes}
          />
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
                    <p className="text-2xl font-bold text-gray-900">{mockProjects.length}</p>
                    <p className="text-xs text-green-600 mt-1">+2 this month</p>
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
                      {formatCurrency(mockProjects.reduce((sum, p) => sum + p.budget, 0))}
                    </p>
                    <p className="text-xs text-gray-600 mt-1">Across all projects</p>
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
                    <p className="text-2xl font-bold text-gray-900">{mockMaterialRequests.length}</p>
                    <p className="text-xs text-yellow-600 mt-1">
                      {mockMaterialRequests.filter(m => m.status === 'pending').length} pending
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
                    <p className="text-2xl font-bold text-gray-900">{mockInvoices.length}</p>
                    <p className="text-xs text-green-600 mt-1">
                      {mockInvoices.filter(i => i.status === 'paid').length} paid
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
                        data={statusDistribution}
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
                    <BarChart data={attendanceData}>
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
                  <LineChart data={attendanceData}>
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
                    {mockAttendance.map((record) => (
                      <tr key={record.id} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-sm text-gray-900">{record.userName}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{record.role}</td>
                        <td className="py-3 px-4 text-sm text-gray-900">{formatDate(record.checkIn, 'time')}</td>
                        <td className="py-3 px-4 text-sm text-gray-900">
                          {record.checkOut ? formatDate(record.checkOut, 'time') : '-'}
                        </td>
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">
                          {record.workHours ? `${record.workHours}h` : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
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
                {mockMaterialRequests.map((request) => (
                  <div key={request.id} className="border-l-4 border-primary-500 pl-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">{request.projectName}</h4>
                        <p className="text-sm text-gray-600">{request.items.length} items • {formatDate(request.requestDate, 'date')}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(request.estimatedCost)}</p>
                        <span className={`text-xs px-2 py-1 rounded-full ${
                          request.status === 'approved' ? 'bg-green-100 text-green-800' :
                          request.status === 'rejected' ? 'bg-red-100 text-red-800' :
                          'bg-yellow-100 text-yellow-800'
                        }`}>
                          {request.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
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
                  {formatCurrency(mockInvoices.reduce((sum, inv) => sum + inv.total, 0))}
                </p>
                <p className="text-sm text-green-600 mt-2">+15% from last month</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">Pending Payments</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(mockInvoices.filter(i => i.status === 'pending').reduce((sum, inv) => sum + inv.total, 0))}
                </p>
                <p className="text-sm text-yellow-600 mt-2">{mockInvoices.filter(i => i.status === 'pending').length} invoices</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent>
                <p className="text-sm text-gray-600 mb-2">Project Expenses</p>
                <p className="text-3xl font-bold text-gray-900">
                  {formatCurrency(mockProjects.reduce((sum, p) => sum + p.spent, 0))}
                </p>
                <p className="text-sm text-gray-600 mt-2">
                  {Math.round((mockProjects.reduce((sum, p) => sum + p.spent, 0) / mockProjects.reduce((sum, p) => sum + p.budget, 0)) * 100)}% of budget
                </p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardTitle>Invoice Status</CardTitle>
            <CardContent>
              <div className="overflow-x-auto">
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
                    {mockInvoices.map((invoice) => (
                      <tr key={invoice.id} className="border-b border-gray-100">
                        <td className="py-3 px-4 text-sm font-medium text-gray-900">{invoice.invoiceNumber}</td>
                        <td className="py-3 px-4 text-sm text-gray-900">{invoice.projectName}</td>
                        <td className="py-3 px-4 text-sm font-semibold text-gray-900">{formatCurrency(invoice.total)}</td>
                        <td className="py-3 px-4 text-sm text-gray-600">{formatDate(invoice.dueDate, 'date')}</td>
                        <td className="py-3 px-4">
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            invoice.status === 'paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {invoice.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
};

export default Reports;
