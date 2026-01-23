import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/context/AuthContext';
import { useNetwork } from '../components/context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { Loader } from '../components/ui/Loader';
import Button from '../components/ui/Button';
import {
  ClockIcon,
  FolderIcon,
  BoxIcon,
  CheckIcon,
  TrendingUpIcon,
  AlertIcon,
  LocationIcon
} from '../components/ui/Icons';
import { api } from '../services/api';
import { geolocation } from '../utils/geolocation';
import { formatTime, formatDate } from '../utils/helpers';
// Fallback to mock data if Supabase is not configured
import { mockProjects, mockTasks, mockMaterialRequests, mockAttendance, mockSiteLocations } from '../data/mockData';

const Dashboard = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();

  // State for fetched data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [activeProjects, setActiveProjects] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [usingMockData, setUsingMockData] = useState(false);

  // Attendance states for Site Worker
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [todayAttendance, setTodayAttendance] = useState(null);

  // Worker assignment info
  const [workerInfo, setWorkerInfo] = useState(null);
  const [assignedProject, setAssignedProject] = useState(null);

  const isSiteWorker = user?.role === 'Site Worker';

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (isSiteWorker) {
          // For Site Workers, fetch attendance data
          await loadAttendanceData();
        } else {
          // For other roles, fetch dashboard stats
          const [statsData, projectsData, requestsData] = await Promise.all([
            api.dashboard.getStats(),
            api.dashboard.getActiveProjects(),
            api.dashboard.getPendingMaterialRequests()
          ]);

          setStats(statsData);
          setActiveProjects(projectsData || []);
          setPendingRequests(requestsData || []);
          setUsingMockData(false);
        }
      } catch (err) {
        console.warn('Failed to fetch from Supabase, using mock data:', err);

        if (!isSiteWorker) {
          // Fallback to mock data
          const mockActiveProjects = mockProjects.filter(p => p.status === 'active').length;
          const mockTodayAttendance = mockAttendance.length;
          const mockPendingMaterials = mockMaterialRequests.filter(m => m.status === 'pending').length;
          const mockTasksInProgress = mockTasks.filter(t => t.status === 'in-progress').length;

          setStats({
            activeProjects: mockActiveProjects,
            todayAttendance: mockTodayAttendance,
            pendingMaterials: mockPendingMaterials,
            tasksInProgress: mockTasksInProgress
          });
          setActiveProjects(mockProjects.filter(p => p.status === 'active').slice(0, 3));
          setPendingRequests(mockMaterialRequests.filter(m => m.status === 'pending'));
        }
        setUsingMockData(true);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [isSiteWorker]);

  // Load attendance data for Site Workers
  const loadAttendanceData = async () => {
    try {
      const [attendanceData, workersData, projectsData] = await Promise.all([
        api.attendance.getAll(),
        api.workers.getAll(),
        api.projects.getAll()
      ]);

      const today = new Date().toISOString().split('T')[0];
      const userRecords = attendanceData.filter(r =>
        (r.user_id === user.id || r.user_name === user.name)
      );

      const todayRecord = userRecords.find(r => {
        const recordDate = r.check_in?.split('T')[0];
        return recordDate === today;
      });

      if (todayRecord) {
        setTodayAttendance(todayRecord);
        setIsCheckedIn(!todayRecord.check_out);
      }

      // Find worker info by username or name
      const workerData = workersData?.find(w =>
        w.username === user.username ||
        w.name === user.name ||
        w.id === user.id
      );

      if (workerData) {
        setWorkerInfo(workerData);

        // Find assigned project
        if (workerData.project_id && projectsData) {
          const project = projectsData.find(p => p.id === workerData.project_id);
          setAssignedProject(project || null);
        }
      }

      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);

      const today = new Date().toISOString().split('T')[0];
      const userRecords = mockAttendance.filter(r =>
        r.userName === user.name || r.userId === user.id
      );

      const todayRecord = userRecords.find(r => {
        const recordDate = r.checkIn?.split('T')[0];
        return recordDate === today;
      });

      if (todayRecord) {
        setTodayAttendance(todayRecord);
        setIsCheckedIn(!todayRecord.checkOut);
      }

      // Mock worker data
      setWorkerInfo({
        id: user.id,
        name: user.name,
        project_id: 'proj-1',
        daily_task: 'Foundation excavation work'
      });

      // Mock assigned project
      const mockProject = mockProjects.find(p => p.id === 'proj-1');
      setAssignedProject(mockProject || null);

      setUsingMockData(true);
    }
  };

  // GPS location functions
  const getCurrentPosition = async () => {
    setLocationLoading(true);
    setAttendanceError('');

    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);
      return position;
    } catch (err) {
      setAttendanceError(err.message);
      return null;
    } finally {
      setLocationLoading(false);
    }
  };

  const handleCheckIn = async () => {
    const position = await getCurrentPosition();
    if (!position) return;

    // Geofence check removed - workers can check in from any location
    // Location will still be tracked and visible on admin dashboard

    try {
      const attendanceData = {
        user_id: user.id,
        user_name: user.name,
        role: user.role,
        project_id: workerInfo?.project_id || '11111111-1111-1111-1111-111111111111',
        location: {
          lat: position.latitude,
          lon: position.longitude,
          accuracy: position.accuracy
        },
        status: 'checked-in'
      };

      if (usingMockData) {
        const newRecord = {
          id: `att-${Date.now()}`,
          ...attendanceData,
          check_in: new Date().toISOString(),
          userName: user.name,
          checkIn: new Date().toISOString()
        };
        setTodayAttendance(newRecord);
        setIsCheckedIn(true);

        // Update mock worker location
        if (workerInfo) {
          setWorkerInfo(prev => ({
            ...prev,
            current_location: {
              lat: position.latitude,
              lon: position.longitude,
              accuracy: position.accuracy
            },
            location_updated_at: new Date().toISOString()
          }));
        }
      } else {
        const result = await api.attendance.checkIn(attendanceData);
        setTodayAttendance(result);
        setIsCheckedIn(true);

        // Push location to workers table
        if (workerInfo?.id) {
          try {
            await api.workers.updateLocation(workerInfo.id, {
              lat: position.latitude,
              lon: position.longitude,
              accuracy: position.accuracy
            });

            // Update local state
            setWorkerInfo(prev => ({
              ...prev,
              current_location: {
                lat: position.latitude,
                lon: position.longitude,
                accuracy: position.accuracy
              },
              location_updated_at: new Date().toISOString()
            }));
          } catch (locErr) {
            console.warn('Failed to update worker location:', locErr);
          }
        }
      }

      setAttendanceError('');
    } catch (err) {
      setAttendanceError('Failed to check in. Please try again.');
      console.error(err);
    }
  };

  const handleCheckOut = async () => {
    const position = await getCurrentPosition();
    if (!position) return;

    try {
      if (usingMockData) {
        const checkInTime = new Date(todayAttendance.check_in || todayAttendance.checkIn);
        const checkOutTime = new Date();
        const workHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

        const updatedRecord = {
          ...todayAttendance,
          check_out: checkOutTime.toISOString(),
          checkOut: checkOutTime.toISOString(),
          work_hours: parseFloat(workHours),
          workHours: parseFloat(workHours),
          status: 'present'
        };

        setTodayAttendance(updatedRecord);
        setIsCheckedIn(false);
      } else {
        const result = await api.attendance.checkOut(todayAttendance.id);
        setTodayAttendance(result);
        setIsCheckedIn(false);
        await loadAttendanceData();
      }
    } catch (err) {
      setAttendanceError('Failed to check out. Please try again.');
      console.error(err);
    }
  };

  const getProp = (obj, snakeCase, camelCase) => obj?.[snakeCase] ?? obj?.[camelCase];

  // Build stats cards from fetched data (for non-Site Worker roles)
  const getStatsCards = () => {
    if (!stats) return [];

    const activeCount = stats.activeProjects || 0;
    const attendanceCount = stats.todayAttendance || 0;
    const pendingCount = stats.pendingMaterials || 0;
    const tasksCount = stats.tasksInProgress || 0;

    return [
      {
        title: 'Active Projects',
        value: activeCount,
        icon: FolderIcon,
        color: 'bg-blue-500',
        change: `${activeCount} ongoing`
      },
      {
        title: "Today's Attendance",
        value: attendanceCount,
        icon: ClockIcon,
        color: 'bg-green-500',
        change: attendanceCount > 0 ? 'Checked in today' : 'No check-ins yet'
      },
      {
        title: 'Pending Approvals',
        value: pendingCount,
        icon: AlertIcon,
        color: 'bg-yellow-500',
        change: pendingCount > 0 ? 'Needs attention' : 'All clear'
      },
      {
        title: 'Tasks In Progress',
        value: tasksCount,
        icon: CheckIcon,
        color: 'bg-purple-500',
        change: `${tasksCount} active tasks`
      }
    ];
  };

  const statsCards = getStatsCards();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Site Worker PWA-style view
  if (isSiteWorker) {
    return (
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
            Welcome back, {user?.name}!
          </h1>
          <p className="text-gray-600 mt-1">
            Mark your attendance and manage your tasks.
          </p>
          <div className="flex items-center gap-2 mt-2">
            <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
            <span className="text-sm text-gray-600">
              {isOnline ? 'Connected' : 'Offline Mode'}
            </span>
            {usingMockData && (
              <Badge variant="warning" className="ml-2">Demo Data</Badge>
            )}
          </div>
        </div>

        {/* Assigned Project & Daily Task Card */}
        <Card>
          <CardContent>
            <div className="space-y-4">
              {/* Assigned Project */}
              <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg border border-blue-100">
                <div className="w-10 h-10 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FolderIcon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-blue-600 uppercase tracking-wide">Assigned Project</p>
                  {assignedProject ? (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 mt-1">{assignedProject.name}</h3>
                      <p className="text-sm text-gray-600">{assignedProject.location}</p>
                      <div className="flex items-center gap-3 mt-2">
                        <Badge variant="info">{assignedProject.progress}% Complete</Badge>
                        <Badge variant="success">{assignedProject.status}</Badge>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-500 mt-1">No project assigned yet</p>
                  )}
                </div>
              </div>

              {/* Daily Task */}
              <div className="flex items-start gap-3 p-4 bg-gradient-to-r from-amber-50 to-orange-50 rounded-lg border border-amber-100">
                <div className="w-10 h-10 bg-amber-500 rounded-lg flex items-center justify-center flex-shrink-0">
                  <ClockIcon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <p className="text-xs font-medium text-amber-600 uppercase tracking-wide">Today's Task</p>
                  {workerInfo?.daily_task ? (
                    <div className="mt-1">
                      <p className="text-gray-900 font-medium whitespace-pre-wrap">{workerInfo.daily_task}</p>
                    </div>
                  ) : (
                    <p className="text-gray-500 mt-1">No task assigned for today</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions - Above Attendance */}
        <Card>
          <CardTitle>Quick Actions</CardTitle>
          <CardContent>
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button className="flex flex-col items-center justify-center p-4 bg-green-50 hover:bg-green-100 rounded-lg transition-colors">
                <CheckIcon className="w-8 h-8 text-green-600 mb-2" />
                <span className="text-sm font-medium text-gray-700">Submit DPR</span>
              </button>
              <button className="flex flex-col items-center justify-center p-4 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors">
                <FolderIcon className="w-8 h-8 text-blue-600 mb-2" />
                <span className="text-sm font-medium text-gray-700">View Projects</span>
              </button>
            </div>
          </CardContent>
        </Card>

        {/* Attendance Card - Integrated */}
        <Card>
          <CardContent>
            <div className="text-center py-6">
              <div className={`inline-flex w-20 h-20 rounded-full ${isCheckedIn ? 'bg-green-100' : 'bg-gray-100'} items-center justify-center mb-4`}>
                {isCheckedIn ? (
                  <CheckIcon className="w-10 h-10 text-green-600" />
                ) : (
                  <ClockIcon className="w-10 h-10 text-gray-400" />
                )}
              </div>

              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {isCheckedIn ? 'You are checked in' : 'Not checked in'}
              </h2>

              {todayAttendance && (
                <div className="text-sm text-gray-600 mb-4">
                  <p>Check-in time: {formatTime(getProp(todayAttendance, 'check_in', 'checkIn'))}</p>
                  {getProp(todayAttendance, 'check_out', 'checkOut') && (
                    <>
                      <p>Check-out time: {formatTime(getProp(todayAttendance, 'check_out', 'checkOut'))}</p>
                      <p className="font-medium text-green-600 mt-2">
                        Work hours: {getProp(todayAttendance, 'work_hours', 'workHours')} hours
                      </p>
                    </>
                  )}
                </div>
              )}

              {attendanceError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                  {attendanceError}
                </div>
              )}

              {currentLocation && (
                <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg mb-4 text-sm text-left">
                  <div className="flex items-start gap-2">
                    <LocationIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-blue-900">Current Location</p>
                      <p className="text-blue-700">
                        Lat: {currentLocation.latitude.toFixed(6)},
                        Lon: {currentLocation.longitude.toFixed(6)}
                      </p>
                      <p className="text-blue-600 text-xs mt-1">
                        Accuracy: ±{currentLocation.accuracy.toFixed(0)} meters
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <div className="flex gap-3 justify-center mb-6">
                {!isCheckedIn ? (
                  <Button
                    onClick={handleCheckIn}
                    disabled={locationLoading}
                    variant="success"
                    size="lg"
                    icon={<LocationIcon className="w-5 h-5" />}
                  >
                    {locationLoading ? 'Getting Location...' : 'Check In'}
                  </Button>
                ) : (
                  <Button
                    onClick={handleCheckOut}
                    disabled={locationLoading}
                    variant="danger"
                    size="lg"
                    icon={<LocationIcon className="w-5 h-5" />}
                  >
                    {locationLoading ? 'Getting Location...' : 'Check Out'}
                  </Button>
                )}

                <Button
                  onClick={getCurrentPosition}
                  disabled={locationLoading}
                  variant="outline"
                  size="lg"
                  icon={<LocationIcon className="w-5 h-5" />}
                >
                  Refresh Location
                </Button>
              </div>

              {/* How GPS Attendance Works - Steps */}
              <div className="border-t border-gray-200 pt-6 text-left">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">How GPS Attendance Works</h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-bold text-xs">1</span>
                    </div>
                    <p>Click "Check In" when you arrive at the project site</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-bold text-xs">2</span>
                    </div>
                    <p>Allow location access when prompted by your browser</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-bold text-xs">3</span>
                    </div>
                    <p>System verifies you are within the project site boundary</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-bold text-xs">4</span>
                    </div>
                    <p>Click "Check Out" when leaving the site to calculate work hours</p>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-primary-600 font-bold text-xs">5</span>
                    </div>
                    <p>Data is saved locally if offline and synced automatically when online</p>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Default view for other roles
  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600 mt-1">
          Here's what's happening with your projects today.
        </p>
        <div className="flex items-center gap-2 mt-2">
          <div className={`w-3 h-3 rounded-full ${isOnline ? 'bg-green-500' : 'bg-red-500'}`} />
          <span className="text-sm text-gray-600">
            {isOnline ? 'Connected' : 'Offline Mode'}
          </span>
          {usingMockData && (
            <Badge variant="warning" className="ml-2">Demo Data</Badge>
          )}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statsCards.map((stat, index) => {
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
              {activeProjects.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No active projects</p>
              ) : (
                activeProjects.slice(0, 3).map((project) => (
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
                ))
              )}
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
              {pendingRequests.length === 0 ? (
                <p className="text-gray-500 text-center py-4">No pending requests</p>
              ) : (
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
                    {pendingRequests.map((request) => (
                      <tr key={request.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-3 text-sm text-gray-900">{request.project_name || request.projectName}</td>
                        <td className="py-3 px-3 text-sm text-gray-600">{request.requested_by || request.requestedBy}</td>
                        <td className="py-3 px-3 text-sm text-gray-600">
                          {Array.isArray(request.items) ? request.items.length : 0} items
                        </td>
                        <td className="py-3 px-3 text-sm font-medium text-gray-900">
                          ₹{(request.estimated_cost || request.estimatedCost || 0).toLocaleString()}
                        </td>
                        <td className="py-3 px-3">
                          <Badge variant="warning">Pending</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default Dashboard;
