import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNetwork } from '../context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import { LocationIcon, CheckIcon, ClockIcon, UserIcon, FolderIcon, ClipboardIcon } from '../components/ui/Icons';
import { geolocation } from '../utils/geolocation';
import { formatTime, formatDate } from '../utils/helpers';
import { api } from '../services/api';
import { mockSiteLocations, mockAttendance, mockProjects, mockDPRs } from '../data/mockData';

const Attendance = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const isProjectManager = user?.role === 'Project Manager';

  // States for Site Engineer view
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [locationLoading, setLocationLoading] = useState(false);
  const [error, setError] = useState('');
  const [todayAttendance, setTodayAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [usingMockData, setUsingMockData] = useState(false);

  // States for Project Manager view
  const [workers, setWorkers] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [allDprs, setAllDprs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isDprModalOpen, setIsDprModalOpen] = useState(false);
  const [workerDprs, setWorkerDprs] = useState([]);

  useEffect(() => {
    if (isProjectManager) {
      loadManagerData();
    } else {
      loadData();
    }
  }, [isProjectManager]);

  // Load data for Project Manager view
  const loadManagerData = async () => {
    try {
      setLoading(true);

      // Try to fetch from Supabase
      let workersData = [];
      let attendanceData = [];
      let dprsData = [];
      let projectsData = [];

      try {
        [workersData, attendanceData, dprsData, projectsData] = await Promise.all([
          api.workers.getAll(),
          api.attendance.getAll(),
          api.dprs.getAll(),
          api.projects.getAll()
        ]);
      } catch (e) {
        console.warn('Some API calls failed:', e);
      }

      // If workers data is empty, use mock workers
      if (!workersData || workersData.length === 0) {
        // Randomly assign workers to the 3 active projects
        const activeProjectIds = ['proj-1', 'proj-2', 'proj-3'];
        const getRandomProject = () => activeProjectIds[Math.floor(Math.random() * activeProjectIds.length)];

        workersData = [
          { id: 'w1', name: 'Ramesh Kumar', username: 'ramesh', project_id: 'proj-1', role: 'Site Worker' },
          { id: 'w2', name: 'Suresh Patil', username: 'suresh', project_id: 'proj-2', role: 'Site Worker' },
          { id: 'w3', name: 'Mahesh Singh', username: 'mahesh', project_id: 'proj-3', role: 'Site Worker' },
          { id: 'w4', name: 'Ganesh Sharma', username: 'ganesh', project_id: 'proj-1', role: 'Site Worker' },
          { id: 'w5', name: 'Rajesh Yadav', username: 'rajesh', project_id: 'proj-2', role: 'Site Worker' },
          { id: 'w6', name: 'Amit Patel', username: 'amit', project_id: 'proj-3', role: 'Site Worker' },
          { id: 'w7', name: 'Vijay Mishra', username: 'vijay', project_id: 'proj-1', role: 'Site Worker' },
          { id: 'w8', name: 'Sanjay Gupta', username: 'sanjay', project_id: 'proj-2', role: 'Site Worker' }
        ];
      }

      // Use mock attendance for demo - Ganesh, Rajesh, and Sanjay are absent; others are present
      const today = new Date().toISOString().split('T')[0];
      const mockAttendanceData = [
        { id: 'wa1', user_name: 'Ramesh Kumar', user_id: 'w1', project_id: 'proj-1', check_in: `${today}T08:15:00`, check_out: null, status: 'checked-in' },
        { id: 'wa2', user_name: 'Suresh Patil', user_id: 'w2', project_id: 'proj-2', check_in: `${today}T08:30:00`, check_out: null, status: 'checked-in' },
        { id: 'wa3', user_name: 'Mahesh Singh', user_id: 'w3', project_id: 'proj-3', check_in: `${today}T08:45:00`, check_out: null, status: 'checked-in' },
        { id: 'wa6', user_name: 'Amit Patel', user_id: 'w6', project_id: 'proj-3', check_in: `${today}T09:15:00`, check_out: null, status: 'checked-in' },
        { id: 'wa7', user_name: 'Vijay Mishra', user_id: 'w7', project_id: 'proj-1', check_in: `${today}T08:20:00`, check_out: null, status: 'checked-in' }
        // Ganesh (w4), Rajesh (w5), and Sanjay (w8) are absent - no attendance records
      ];

      // Use mock attendance if DB attendance is empty (for demo)
      if (!attendanceData || attendanceData.length === 0) {
        attendanceData = mockAttendanceData;
      }

      // Mock DPRs for workers
      const mockDprData = [
        { id: 'wd1', submitted_by: 'Suresh Patil', project_name: 'Commercial Mall Construction', date: today, work_description: 'Steel reinforcement installation for basement level', status: 'approved', weather: 'Sunny' },
        { id: 'wd2', submitted_by: 'Mahesh Singh', project_name: 'Highway Bridge Project', date: today, work_description: 'Pier foundation concrete pouring', status: 'submitted', weather: 'Cloudy' },
        { id: 'wd3', submitted_by: 'Rajesh Yadav', project_name: 'Commercial Mall Construction', date: today, work_description: 'Elevator shaft construction work', status: 'approved', weather: 'Sunny' },
        { id: 'wd4', submitted_by: 'Sanjay Gupta', project_name: 'Commercial Mall Construction', date: today, work_description: 'Formwork installation for columns', status: 'submitted', weather: 'Sunny' },
        { id: 'wd5', submitted_by: 'Ramesh Kumar', project_name: 'Residential Complex - Tower A', date: '2024-12-17', work_description: 'Foundation work section A', status: 'approved', weather: 'Sunny' },
        { id: 'wd6', submitted_by: 'Amit Patel', project_name: 'Highway Bridge Project', date: today, work_description: 'Bridge deck reinforcement work', status: 'approved', weather: 'Partly Cloudy' }
      ];

      if (!dprsData || dprsData.length === 0) {
        dprsData = mockDprData;
      }

      // Use mock projects if needed
      if (!projectsData || projectsData.length === 0) {
        projectsData = mockProjects;
      }

      setWorkers(workersData);
      setAllAttendance(attendanceData);
      setAllDprs(dprsData);
      setProjects(projectsData);
      setUsingMockData(!attendanceData || attendanceData === mockAttendanceData);
    } finally {
      setLoading(false);
    }
  };

  // Load data for Site Engineer view
  const loadData = async () => {
    try {
      setLoading(true);

      const attendanceData = await api.attendance.getAll();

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

      setAttendanceHistory(userRecords.slice(0, 10));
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

      setAttendanceHistory(userRecords.slice(0, 10));
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPosition = async () => {
    setLocationLoading(true);
    setError('');

    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);
      return position;
    } catch (err) {
      setError(err.message);
      return null;
    } finally {
      setLocationLoading(false);
    }
  };

  const handleCheckIn = async () => {
    const position = await getCurrentPosition();
    if (!position) return;

    const projectLocation = mockSiteLocations['proj-1'];
    const isInGeofence = geolocation.isWithinGeofence(
      position.latitude,
      position.longitude,
      projectLocation.lat,
      projectLocation.lon,
      projectLocation.radius
    );

    if (!isInGeofence) {
      setError('You are not within the project site boundary. Please move closer to the site.');
      return;
    }

    try {
      const attendanceData = {
        user_id: user.id,
        user_name: user.name,
        role: user.role,
        project_id: '11111111-1111-1111-1111-111111111111',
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
      } else {
        const result = await api.attendance.checkIn(attendanceData);
        setTodayAttendance(result);
        setIsCheckedIn(true);
      }

      setError('');
    } catch (err) {
      setError('Failed to check in. Please try again.');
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
        await loadData();
      }
    } catch (err) {
      setError('Failed to check out. Please try again.');
      console.error(err);
    }
  };

  // Helper functions
  const getProp = (obj, snakeCase, camelCase) => obj?.[snakeCase] ?? obj?.[camelCase];

  const getProjectName = (projectId) => {
    const project = projects.find(p => p.id === projectId);
    return project?.name || 'Unassigned';
  };

  const getWorkerAttendanceToday = (workerName, workerId) => {
    const today = new Date().toISOString().split('T')[0];
    return allAttendance.find(a => {
      const recordDate = (a.check_in || a.checkIn)?.split('T')[0];
      return recordDate === today &&
        (a.user_name === workerName || a.user_id === workerId || a.userName === workerName);
    });
  };

  const isWorkerPresentNow = (workerName, workerId) => {
    const attendance = getWorkerAttendanceToday(workerName, workerId);
    if (!attendance) return false;
    const checkOut = attendance.check_out || attendance.checkOut;
    return !checkOut; // Present if checked in but not checked out
  };

  const getWorkerDprCount = (workerName) => {
    return allDprs.filter(d =>
      (d.submitted_by === workerName || d.submittedBy === workerName)
    ).length;
  };

  const openWorkerDprs = (worker) => {
    setSelectedWorker(worker);
    const dprs = allDprs.filter(d =>
      (d.submitted_by === worker.name || d.submittedBy === worker.name)
    );
    setWorkerDprs(dprs);
    setIsDprModalOpen(true);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading data...</p>
        </div>
      </div>
    );
  }

  // Project Manager View - Worker Management Panel
  if (isProjectManager) {
    const presentWorkers = workers.filter(w => isWorkerPresentNow(w.name, w.id));
    const absentWorkers = workers.filter(w => !isWorkerPresentNow(w.name, w.id));

    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Worker Management</h1>
            <p className="text-gray-600 mt-1">Monitor site workers, attendance and their daily reports</p>
          </div>
          {usingMockData && (
            <Badge variant="warning">Demo Data</Badge>
          )}
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Workers</p>
                <p className="text-3xl font-bold text-gray-900">{workers.length}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-lg">
                <UserIcon className="w-6 h-6 text-blue-600" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Present Today</p>
                <p className="text-3xl font-bold text-green-600">{presentWorkers.length}</p>
              </div>
              <div className="bg-green-100 p-3 rounded-lg">
                <CheckIcon className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </Card>
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Absent/Not Checked In</p>
                <p className="text-3xl font-bold text-red-600">{absentWorkers.length}</p>
              </div>
              <div className="bg-red-100 p-3 rounded-lg">
                <ClockIcon className="w-6 h-6 text-red-600" />
              </div>
            </div>
          </Card>
        </div>

        {/* Workers List */}
        <Card>
          <CardTitle>All Site Workers</CardTitle>
          <CardContent>
            <div className="overflow-x-auto mt-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Worker Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Assigned Project</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Check-in Time</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">DPRs</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {workers.map((worker) => {
                    const attendance = getWorkerAttendanceToday(worker.name, worker.id);
                    const isPresent = isWorkerPresentNow(worker.name, worker.id);
                    const checkInTime = attendance ? (attendance.check_in || attendance.checkIn) : null;
                    const dprCount = getWorkerDprCount(worker.name);

                    return (
                      <tr key={worker.id} className="border-b border-gray-100 hover:bg-gray-50">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                              <UserIcon className="w-4 h-4 text-primary-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{worker.name}</p>
                              <p className="text-xs text-gray-500">@{worker.username}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <FolderIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-700">
                              {worker.project_id ? getProjectName(worker.project_id) : 'Unassigned'}
                            </span>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          {isPresent ? (
                            <Badge variant="success">
                              <span className="flex items-center gap-1">
                                <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
                                On Site
                              </span>
                            </Badge>
                          ) : attendance ? (
                            <Badge variant="info">Checked Out</Badge>
                          ) : (
                            <Badge variant="danger">Absent</Badge>
                          )}
                        </td>
                        <td className="py-3 px-4 text-sm text-gray-600">
                          {checkInTime ? formatTime(checkInTime) : '-'}
                        </td>
                        <td className="py-3 px-4">
                          <span className="text-sm font-medium text-gray-900">{dprCount}</span>
                          <span className="text-xs text-gray-500"> reports</span>
                        </td>
                        <td className="py-3 px-4">
                          <Button
                            onClick={() => openWorkerDprs(worker)}
                            variant="outline"
                            size="sm"
                            icon={<ClipboardIcon className="w-4 h-4" />}
                          >
                            View DPRs
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Worker DPR Modal */}
        <Modal
          isOpen={isDprModalOpen}
          onClose={() => setIsDprModalOpen(false)}
          title={`DPRs - ${selectedWorker?.name}`}
          size="lg"
        >
          <div className="space-y-4 max-h-[70vh] overflow-y-auto">
            {workerDprs.length === 0 ? (
              <div className="text-center py-8">
                <ClipboardIcon className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">No DPRs submitted by this worker yet</p>
              </div>
            ) : (
              workerDprs.map((dpr) => (
                <Card key={dpr.id}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-medium text-gray-900">
                        {dpr.project_name || dpr.projectName}
                      </h4>
                      <p className="text-sm text-gray-600">{formatDate(dpr.date, 'date')}</p>
                    </div>
                    <Badge variant={dpr.status === 'approved' ? 'success' : dpr.status === 'rejected' ? 'danger' : 'warning'}>
                      {dpr.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-700 mb-2">
                    {dpr.work_description || dpr.workDescription}
                  </p>
                  <div className="flex items-center gap-4 text-xs text-gray-500 mb-3">
                    <span>Weather: {dpr.weather}</span>
                    {dpr.quantity && <span>Qty: {dpr.quantity}</span>}
                    {(dpr.labor_count || dpr.laborCount) > 0 && (
                      <span>Workers: {dpr.labor_count || dpr.laborCount}</span>
                    )}
                  </div>

                  {/* DPR Photos */}
                  {dpr.photos && dpr.photos.length > 0 && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs font-medium text-gray-600 mb-2">📷 Photos ({dpr.photos.length})</p>
                      <div className="grid grid-cols-3 gap-2">
                        {dpr.photos.map((photo, index) => (
                          <a
                            key={index}
                            href={photo}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block"
                          >
                            <img
                              src={photo}
                              alt={`DPR Photo ${index + 1}`}
                              className="w-full h-24 object-cover rounded-lg border border-gray-200 hover:border-primary-500 transition-colors cursor-pointer"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23ccc"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg>';
                              }}
                            />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Materials */}
                  {dpr.materials && (Array.isArray(dpr.materials) ? dpr.materials.length > 0 : dpr.materials) && (
                    <div className="mt-3 pt-3 border-t border-gray-100">
                      <p className="text-xs font-medium text-gray-600 mb-1">Materials Used:</p>
                      <p className="text-xs text-gray-500">
                        {Array.isArray(dpr.materials) ? dpr.materials.join(', ') : dpr.materials}
                      </p>
                    </div>
                  )}

                  {/* Remarks */}
                  {dpr.remarks && (
                    <div className="mt-2">
                      <p className="text-xs text-gray-500 italic">"{dpr.remarks}"</p>
                    </div>
                  )}
                </Card>
              ))
            )}
          </div>
        </Modal>
      </div>
    );
  }

  // Site Engineer View - GPS Attendance
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">GPS Attendance</h1>
          <p className="text-gray-600 mt-1">Mark your attendance with GPS verification</p>
        </div>
        {usingMockData && (
          <Badge variant="warning">Demo Data</Badge>
        )}
      </div>

      {/* Current Status Card */}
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

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                {error}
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
        </CardContent>
      </Card>

      {/* Attendance History */}
      <Card>
        <CardTitle>Attendance History</CardTitle>
        <CardContent>
          <div className="space-y-3 mt-4">
            {attendanceHistory.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No attendance records yet</p>
            ) : (
              attendanceHistory.map((record, index) => {
                const checkIn = getProp(record, 'check_in', 'checkIn');
                const checkOut = getProp(record, 'check_out', 'checkOut');
                const workHours = getProp(record, 'work_hours', 'workHours');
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
                            {workHours}h
                          </span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={checkOut ? 'success' : 'info'}>
                        {checkOut ? 'Complete' : 'Active'}
                      </Badge>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Info Card */}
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
        </CardContent>
      </Card>
    </div>
  );
};

export default Attendance;
