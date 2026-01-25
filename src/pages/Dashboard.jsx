import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  AlertIcon,
  LocationIcon,
  ShieldCheckIcon
} from '../components/ui/Icons';
import { WorkerQRCode } from '../components/ui/WorkerQRCode';
import { api } from '../services/api';
import { geolocation } from '../utils/geolocation';
import { formatTime, formatDate } from '../utils/helpers';
import { OTPPermitModal } from '../components/OTPPermitModal';
import PettyCashWallet from '../components/PettyCashWallet';
import PettyCashManagement from '../components/PettyCashManagement';
// Fallback to mock data if Supabase is not configured
import { mockProjects, mockTasks, mockMaterialRequests, mockAttendance, mockSiteLocations } from '../data/mockData';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isOnline } = useNetwork();

  // State for fetched data
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState(null);
  const [activeProjects, setActiveProjects] = useState([]);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [usingMockData, setUsingMockData] = useState(false);

  // Site Engineer assignment info
  const [workerInfo, setWorkerInfo] = useState(null);
  const [assignedProject, setAssignedProject] = useState(null);

  // Attendance states for Site Engineer
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [attendanceError, setAttendanceError] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);

  // Workers assigned to Site Engineer's project (for Site Engineer view)
  const [projectWorkers, setProjectWorkers] = useState([]);

  // OTP Permit-to-Work states
  const [showPermitModal, setShowPermitModal] = useState(false);
  const [permitLoading, setPermitLoading] = useState(false);
  const [myPermits, setMyPermits] = useState([]);

  const isSiteEngineer = user?.role === 'Site Engineer';
  const isWorker = user?.role === 'Worker';
  const showGPSAttendance = isSiteEngineer || isWorker;

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        setError(null);

        if (showGPSAttendance) {
          // For Site Engineers and Workers, fetch assigned project and task data
          await loadSiteEngineerData();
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

        if (!showGPSAttendance) {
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
  }, [showGPSAttendance]);

  // Load data for Site Engineers and Workers
  const loadSiteEngineerData = async () => {
    try {
      const [workersData, projectsData, attendanceData] = await Promise.all([
        api.workers.getAll(),
        api.projects.getAll(),
        api.attendance.getAll()
      ]);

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

      // Check today's attendance
      const today = new Date().toISOString().split('T')[0];
      const userRecords = attendanceData?.filter(r =>
        (r.user_id === user.id || r.user_name === user.name)
      ) || [];

      const todayRecord = userRecords.find(r => {
        const recordDate = r.check_in?.split('T')[0];
        return recordDate === today;
      });

      if (todayRecord) {
        setTodayAttendance(todayRecord);
        setIsCheckedIn(!todayRecord.check_out);
      }

      // Set attendance history (last 10 records)
      setAttendanceHistory(userRecords.slice(0, 10));

      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);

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

  // Get current GPS position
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

  // Handle Check In
  const handleCheckIn = async () => {
    setLocationLoading(true);
    setAttendanceError('');

    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);

      console.log('Check-in attempt:', {
        user: user?.name,
        userPosition: { lat: position.latitude, lon: position.longitude },
        assignedProject: assignedProject?.name,
        projectId: workerInfo?.project_id,
        projectLocation: assignedProject ? { lat: assignedProject.latitude || assignedProject.location_lat, lon: assignedProject.longitude || assignedProject.location_lng } : null,
        geofenceRadius: assignedProject?.geofence_radius
      });

      // STRICT GEO-FENCING: Require assigned project with valid coordinates
      if (!workerInfo?.project_id || !assignedProject) {
        setAttendanceError('You must be assigned to a project before you can check in. Please contact your Project Manager.');
        setLocationLoading(false);
        return;
      }

      // Get project coordinates (support both naming conventions)
      const projectLat = assignedProject.latitude || assignedProject.location_lat;
      const projectLon = assignedProject.longitude || assignedProject.location_lng;

      if (!projectLat || !projectLon) {
        setAttendanceError('Your assigned project does not have a GPS location set. Please contact your Project Manager to set the project location on the Site Map.');
        setLocationLoading(false);
        return;
      }

      // Check if within project geofence
      const geofenceRadius = assignedProject.geofence_radius || 100; // Default 100m
      const distance = geolocation.calculateDistance(
        position.latitude,
        position.longitude,
        projectLat,
        projectLon
      );

      console.log('Geo-fence check:', {
        userLat: position.latitude,
        userLon: position.longitude,
        projectLat,
        projectLon,
        distance: Math.round(distance),
        geofenceRadius,
        isWithin: distance <= geofenceRadius
      });

      if (distance > geofenceRadius) {
        setAttendanceError(
          `You are ${Math.round(distance)}m away from ${assignedProject.name}. ` +
          `You must be within ${geofenceRadius}m of the project site to check in. ` +
          `Please move closer to the site location.`
        );
        setLocationLoading(false);
        return;
      }

      const attendanceData = {
        user_id: user.id,
        user_name: user.name,
        role: user.role,
        project_id: workerInfo?.project_id || null,
        worker_id: user.workerId || workerInfo?.id || null, // Include worker_id for tracking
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
          check_in: new Date().toISOString()
        };
        setTodayAttendance(newRecord);
        setIsCheckedIn(true);
      } else {
        // Update worker location
        if (workerInfo?.id) {
          try {
            await api.workers.updateLocation(workerInfo.id, {
              lat: position.latitude,
              lon: position.longitude,
              accuracy: position.accuracy
            });
          } catch (locErr) {
            console.warn('Failed to update worker location:', locErr);
          }
        }

        const result = await api.attendance.checkIn(attendanceData);
        setTodayAttendance(result);
        setIsCheckedIn(true);
      }
    } catch (err) {
      setAttendanceError(err.message || 'Failed to check in. Please try again.');
      console.error(err);
    } finally {
      setLocationLoading(false);
    }
  };

  // Handle Check Out
  const handleCheckOut = async () => {
    setLocationLoading(true);
    setAttendanceError('');

    try {
      await geolocation.getCurrentPosition();

      if (usingMockData) {
        const checkInTime = new Date(todayAttendance.check_in);
        const checkOutTime = new Date();
        const workHours = ((checkOutTime - checkInTime) / (1000 * 60 * 60)).toFixed(2);

        const updatedRecord = {
          ...todayAttendance,
          check_out: checkOutTime.toISOString(),
          work_hours: parseFloat(workHours),
          status: 'present'
        };

        setTodayAttendance(updatedRecord);
        setIsCheckedIn(false);
      } else {
        const result = await api.attendance.checkOut(todayAttendance.id);
        setTodayAttendance(result);
        setIsCheckedIn(false);
      }
    } catch (err) {
      setAttendanceError(err.message || 'Failed to check out. Please try again.');
      console.error(err);
    } finally {
      setLocationLoading(false);
    }
  };

  // Handle OTP Permit Request
  const handlePermitRequest = async (permitData) => {
    setPermitLoading(true);
    try {
      const result = await api.permitRequests.create(permitData);
      setMyPermits(prev => [result, ...prev]);
      return result;
    } catch (err) {
      console.error('Failed to create permit request:', err);
      throw err;
    } finally {
      setPermitLoading(false);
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

  // Site Engineer / Worker Dashboard - Integrated GPS Attendance
  if (showGPSAttendance) {
    return (
      <div className="space-y-4 pb-4">
        {/* Welcome Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl md:text-2xl font-bold text-gray-900">
              Hi, {user?.name?.split(' ')[0]}!
            </h1>
            <p className="text-sm text-gray-600 mt-1">
              {isWorker ? 'Mark your attendance' : 'Mark attendance and view your assignments'}
            </p>
          </div>
          {usingMockData && (
            <Badge variant="warning">Demo Data</Badge>
          )}
        </div>

        {/* Project & Task Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Assigned Project Card */}
          <Card className="border-l-4 border-l-blue-500">
            <CardContent>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <FolderIcon className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-blue-600 uppercase tracking-wider">Project</p>
                  {assignedProject ? (
                    <>
                      <h3 className="text-lg font-bold text-gray-900 truncate">{assignedProject.name}</h3>
                      <p className="text-sm text-gray-500 flex items-center gap-1 mt-1">
                        <LocationIcon className="w-3 h-3" />
                        <span className="truncate">{assignedProject.location}</span>
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-blue-500 h-2 rounded-full transition-all"
                            style={{ width: `${assignedProject.progress || 0}%` }}
                          />
                        </div>
                        <span className="text-xs font-medium text-gray-600">{assignedProject.progress || 0}%</span>
                      </div>
                    </>
                  ) : (
                    <p className="text-gray-500 text-sm mt-1">No project assigned</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Task Card */}
          <Card className="border-l-4 border-l-amber-500">
            <CardContent>
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <ClockIcon className="w-6 h-6 text-amber-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-amber-600 uppercase tracking-wider">Task</p>
                  {workerInfo?.daily_task ? (
                    <div className="mt-1">
                      <p className="text-gray-900 font-medium whitespace-pre-wrap text-sm leading-relaxed">
                        {workerInfo.daily_task}
                      </p>
                      <p className="text-xs text-gray-400 mt-2 flex items-center gap-1">
                        <CheckIcon className="w-3 h-3 text-green-500" />
                        Assigned by Project Manager
                      </p>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm mt-1">No task assigned</p>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid gap-3 grid-cols-2">
          <button
            onClick={() => navigate('/projects')}
            className="flex items-center justify-center gap-2 p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors border border-blue-200"
          >
            <FolderIcon className="w-5 h-5 text-blue-600" />
            <span className="text-sm font-semibold text-gray-700">View Projects</span>
          </button>
          {isSiteEngineer && (
            <button
              onClick={() => setShowPermitModal(true)}
              className="flex items-center justify-center gap-2 p-4 bg-orange-50 hover:bg-orange-100 rounded-xl transition-colors border border-orange-200"
            >
              <AlertIcon className="w-5 h-5 text-orange-600" />
              <span className="text-sm font-semibold text-gray-700">Request Permit</span>
            </button>
          )}
        </div>

        {/* Petty Cash Wallet - Site Engineer Only */}
        {isSiteEngineer && (
          <PettyCashWallet
            user={user}
            assignedProject={assignedProject}
            workerInfo={workerInfo}
          />
        )}

        {/* Worker QR Code Card - For Tool Checkout */}
        {isWorker && workerInfo && (
          <Card className="border-2 border-orange-200 bg-gradient-to-br from-orange-50 to-amber-50">
            <CardContent>
              <div className="flex flex-col md:flex-row items-center gap-6 py-4">
                <div className="flex-shrink-0">
                  <WorkerQRCode
                    worker={{
                      id: workerInfo.id || user.id,
                      name: workerInfo.name || user.name,
                      username: workerInfo.username || user.username
                    }}
                    size="lg"
                    showFullscreen={true}
                  />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-lg font-bold text-gray-900 flex items-center justify-center md:justify-start gap-2">
                    <svg className="w-5 h-5 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                    </svg>
                    My Tool Checkout QR
                  </h3>
                  <p className="text-sm text-gray-600 mt-2">
                    Show this QR code to your Site Engineer when borrowing or returning tools.
                    This links tools to your account for accountability.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2 justify-center md:justify-start">
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-xs font-medium">
                      <ShieldCheckIcon className="w-3 h-3" />
                      Verified Identity
                    </span>
                    <span className="inline-flex items-center gap-1 px-3 py-1 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                      <CheckIcon className="w-3 h-3" />
                      Tool Accountability
                    </span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* GPS Attendance Card */}
        <Card>
          <CardContent>
            <div className="py-4">
              <div className="text-center">
                <div className={`inline-flex w-20 h-20 rounded-full ${isCheckedIn ? 'bg-green-100' : 'bg-gray-100'} items-center justify-center mb-4`}>
                  {isCheckedIn ? (
                    <CheckIcon className="w-10 h-10 text-green-600" />
                  ) : (
                    <ClockIcon className="w-10 h-10 text-gray-400" />
                  )}
                </div>

                <h2 className="text-xl font-semibold text-gray-900 mb-4">
                  {isCheckedIn ? 'You are checked in' : 'Not checked in'}
                </h2>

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
                          Lat: {currentLocation.latitude.toFixed(6)}, Lon: {currentLocation.longitude.toFixed(6)}
                        </p>
                        <p className="text-blue-600 text-xs mt-1">
                          Accuracy: ±{currentLocation.accuracy.toFixed(0)} meters
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex gap-3 justify-center">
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
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Attendance History */}
        {attendanceHistory.length > 0 && (
          <Card>
            <CardTitle>Attendance History</CardTitle>
            <CardContent>
              <div className="space-y-3 mt-4">
                {attendanceHistory.map((record, index) => {
                  const checkIn = record.check_in;
                  const checkOut = record.check_out;
                  const workHours = record.work_hours;
                  const recordDate = checkIn?.split('T')[0];

                  return (
                    <div key={record.id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium text-gray-900">{formatDate(recordDate, 'date')}</p>
                        <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                          <span>In: {formatTime(checkIn)}</span>
                          {checkOut && <span>Out: {formatTime(checkOut)}</span>}
                          {workHours && (
                            <span className="text-green-600 font-medium">
                              {workHours.toFixed(2)}h
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {record.face_verified && (
                          <Badge variant="success" className="flex items-center gap-1">
                            <ShieldCheckIcon className="w-3 h-3" />
                            Face ID
                          </Badge>
                        )}
                        <Badge variant={checkOut ? 'success' : 'info'}>
                          {checkOut ? 'Complete' : 'Active'}
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardTitle>How GPS Attendance Works</CardTitle>
          <CardContent>
            <div className="space-y-3 mt-4 text-sm text-gray-600">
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
                <p>Your location is recorded with GPS coordinates</p>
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
          </CardContent>
        </Card>

        {/* OTP Permit-to-Work Modal */}
        {isSiteEngineer && (
          <OTPPermitModal
            isOpen={showPermitModal}
            onClose={() => setShowPermitModal(false)}
            onSubmit={handlePermitRequest}
            user={user}
            assignedProject={assignedProject}
            isLoading={permitLoading}
          />
        )}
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
          <div className="grid grid-cols-2 gap-3 mt-3">
            <button
              onClick={() => navigate('/materials')}
              className="flex flex-col items-center justify-center p-3 bg-orange-50 hover:bg-orange-100 rounded-lg transition-colors"
            >
              <BoxIcon className="w-6 h-6 text-orange-600 mb-1" />
              <span className="text-sm font-medium text-gray-700">Request Material</span>
            </button>
            <button
              onClick={() => navigate('/projects')}
              className="flex flex-col items-center justify-center p-3 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <FolderIcon className="w-6 h-6 text-blue-600 mb-1" />
              <span className="text-sm font-medium text-gray-700">View Projects</span>
            </button>
          </div>
        </CardContent>
      </Card>

      {/* Petty Cash Management - Project Manager Only */}
      {user?.role === 'Project Manager' && (
        <PettyCashManagement />
      )}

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
