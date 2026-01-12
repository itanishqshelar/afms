import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useNetwork } from '../context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { 
  ClockIcon, 
  FolderIcon, 
  BoxIcon, 
  CheckIcon,
  TrendingUpIcon,
  AlertIcon 
} from '../components/ui/Icons';
import { mockProjects, mockTasks, mockMaterialRequests, mockAttendance } from '../data/mockData';

const Dashboard = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();

  // Get role-specific data
  const getStatsForRole = () => {
    const activeProjects = mockProjects.filter(p => p.status === 'active').length;
    const todayAttendance = mockAttendance.length;
    const pendingMaterials = mockMaterialRequests.filter(m => m.status === 'pending').length;
    const tasksInProgress = mockTasks.filter(t => t.status === 'in-progress').length;

    const commonStats = [
      {
        title: 'Active Projects',
        value: activeProjects,
        icon: FolderIcon,
        color: 'bg-blue-500',
        change: '+2 this month'
      },
      {
        title: "Today's Attendance",
        value: todayAttendance,
        icon: ClockIcon,
        color: 'bg-green-500',
        change: '85% present'
      },
      {
        title: 'Pending Approvals',
        value: pendingMaterials,
        icon: AlertIcon,
        color: 'bg-yellow-500',
        change: 'Requires attention'
      },
      {
        title: 'Tasks In Progress',
        value: tasksInProgress,
        icon: CheckIcon,
        color: 'bg-purple-500',
        change: '65% completion'
      }
    ];

    return commonStats;
  };

  const stats = getStatsForRole();

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}! 👋
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your projects today.
        </p>
        <div className="flex items-center gap-2 mt-2">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-600">
            {isOnline ? 'Connected' : 'Offline Mode'}
          </span>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card key={index} hover>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <p className="text-sm text-gray-600 mb-1">{stat.title}</p>
                  <p className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</p>
                  <p className="text-xs text-gray-500">{stat.change}</p>
                </div>
                <div className={`${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Quick Actions */}
      <Card>
        <CardTitle>Quick Actions</CardTitle>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
            {user?.role !== 'Owner' && user?.role !== 'Accounts' && (
              <>
                <button className="flex flex-col items-center justify-center p-4 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors">
                  <ClockIcon className="w-8 h-8 text-primary-600 mb-2" />
                  <span className="text-sm font-medium text-gray-700">Mark Attendance</span>
                </button>
                <button className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                  <CheckIcon className="w-8 h-8 text-green-600 mb-2" />
                  <span className="text-sm font-medium text-gray-700">Submit DPR</span>
                </button>
              </>
            )}
            <button className="flex flex-col items-center justify-center p-4 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors">
              <BoxIcon className="w-8 h-8 text-orange-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">Request Material</span>
            </button>
            <button className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
              <FolderIcon className="w-8 h-8 text-blue-600 mb-2" />
              <span className="text-sm font-medium text-gray-700">View Projects</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Two Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Projects */}
        <Card>
          <CardTitle>Active Projects</CardTitle>
          <CardContent>
            <div className="space-y-4 mt-4">
              {mockProjects.filter(p => p.status === 'active').slice(0, 3).map((project) => (
                <div key={project.id} className="border-l-4 border-primary-500 pl-4">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-900">{project.name}</h4>
                      <p className="text-sm text-gray-600">{project.location}</p>
                    </div>
                    <Badge variant="success">{project.progress}%</Badge>
                  </div>
                  <ProgressBar percentage={project.progress} showLabel={false} height="sm" />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Recent Activities */}
        <Card>
          <CardTitle>Recent Activities</CardTitle>
          <CardContent>
            <div className="space-y-4 mt-4">
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <CheckIcon className="w-4 h-4 text-green-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">DPR Approved</p>
                  <p className="text-xs text-gray-600">Residential Complex - Tower A</p>
                  <p className="text-xs text-gray-500 mt-1">2 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <BoxIcon className="w-4 h-4 text-blue-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Material Request Approved</p>
                  <p className="text-xs text-gray-600">200 sqm Waterproofing Membrane</p>
                  <p className="text-xs text-gray-500 mt-1">5 hours ago</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <div className="w-8 h-8 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                  <ClockIcon className="w-4 h-4 text-orange-600" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">Attendance Marked</p>
                  <p className="text-xs text-gray-600">25 workers checked in</p>
                  <p className="text-xs text-gray-500 mt-1">8 hours ago</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Material Requests Overview */}
      {(user?.role === 'Project Manager' || user?.role === 'Accounts') && (
        <Card>
          <CardTitle>Pending Material Requests</CardTitle>
          <CardContent>
            <div className="overflow-x-auto mt-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Project</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Requested By</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Items</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Amount</th>
                    <th className="text-left py-2 px-3 text-sm font-medium text-gray-700">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {mockMaterialRequests.filter(m => m.status === 'pending').map((request) => (
                    <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-3 text-sm text-gray-900">{request.projectName}</td>
                      <td className="py-3 px-3 text-sm text-gray-600">{request.requestedBy}</td>
                      <td className="py-3 px-3 text-sm text-gray-600">{request.items.length} items</td>
                      <td className="py-3 px-3 text-sm font-medium text-gray-900">₹{request.estimatedCost.toLocaleString()}</td>
                      <td className="py-3 px-3">
                        <Badge variant="warning">Pending</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
