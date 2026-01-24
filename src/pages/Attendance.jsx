import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/context/AuthContext';
import { useNetwork } from '../components/context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import { LocationIcon, CheckIcon, ClockIcon, UserIcon, FolderIcon, ClipboardIcon, CameraIcon, ShieldCheckIcon } from '../components/ui/Icons';
import { FacialCapture } from '../components/ui/FacialCapture';
import { geolocation } from '../utils/geolocation';
import { formatTime, formatDate } from '../utils/helpers';
import { api } from '../services/api';
import { supabase } from '../lib/supabaseClient';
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

  // Geofence validation states
  const [geofenceStatus, setGeofenceStatus] = useState(null); // 'inside', 'outside', 'checking', null
  const [assignedProject, setAssignedProject] = useState(null);
  const [distanceToSite, setDistanceToSite] = useState(null);

  // States for Project Manager view
  const [workers, setWorkers] = useState([]);
  const [allAttendance, setAllAttendance] = useState([]);
  const [allDprs, setAllDprs] = useState([]);
  const [projects, setProjects] = useState([]);
  const [activeProjects, setActiveProjects] = useState([]);
  const [selectedWorker, setSelectedWorker] = useState(null);
  const [isDprModalOpen, setIsDprModalOpen] = useState(false);
  const [workerDprs, setWorkerDprs] = useState([]);
  const [assigningWorker, setAssigningWorker] = useState(null);
  const [assignmentSuccess, setAssignmentSuccess] = useState('');

  // States for Task Assignment
  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [taskWorker, setTaskWorker] = useState(null);
  const [currentTask, setCurrentTask] = useState('');
  const [savingTask, setSavingTask] = useState(false);

  // States for Add Worker
  const [isAddWorkerModalOpen, setIsAddWorkerModalOpen] = useState(false);
  const [newWorkerName, setNewWorkerName] = useState('');
  const [newWorkerUsername, setNewWorkerUsername] = useState('');
  const [newWorkerPassword, setNewWorkerPassword] = useState('');
  const [addingWorker, setAddingWorker] = useState(false);

  // States for Facial Check-In (for workers)
  const [isFacialCheckInOpen, setIsFacialCheckInOpen] = useState(false);
  const [selectedWorkerForCheckIn, setSelectedWorkerForCheckIn] = useState(null);
  const [pendingLocation, setPendingLocation] = useState(null);
  const [pendingProjectData, setPendingProjectData] = useState(null);

  // Predefined tasks for quick selection
  const predefinedTasks = [
    'Foundation excavation work',
    'Concrete pouring',
    'Steel reinforcement installation',
    'Formwork setup',
    'Brick masonry work',
    'Plastering work',
    'Electrical wiring',
    'Plumbing installation',
    'Waterproofing work',
    'Site cleaning and preparation',
    'Material loading/unloading',
    'Quality inspection',
    'Safety equipment check',
    'Equipment maintenance'
  ];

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
          { id: 'w1', name: 'Ramesh Kumar', username: 'ramesh', project_id: 'proj-1', role: 'Site Engineer' },
          { id: 'w2', name: 'Suresh Patil', username: 'suresh', project_id: 'proj-2', role: 'Site Engineer' },
          { id: 'w3', name: 'Mahesh Singh', username: 'mahesh', project_id: 'proj-3', role: 'Site Engineer' },
          { id: 'w4', name: 'Ganesh Sharma', username: 'ganesh', project_id: 'proj-1', role: 'Site Engineer' },
          { id: 'w5', name: 'Rajesh Yadav', username: 'rajesh', project_id: 'proj-2', role: 'Site Engineer' },
          { id: 'w6', name: 'Amit Patel', username: 'amit', project_id: 'proj-3', role: 'Site Engineer' },
          { id: 'w7', name: 'Vijay Mishra', username: 'vijay', project_id: 'proj-1', role: 'Site Engineer' },
          { id: 'w8', name: 'Sanjay Gupta', username: 'sanjay', project_id: 'proj-2', role: 'Site Engineer' }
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

      // Filter active projects for assignment dropdown
      const activeProjectsList = projectsData.filter(p =>
        p.status === 'active' || p.status === 'Active'
      );

      setWorkers(workersData);
      setAllAttendance(attendanceData);
      setAllDprs(dprsData);
      setProjects(projectsData);
      setActiveProjects(activeProjectsList);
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
    setGeofenceStatus('checking');
    setError('');

    const position = await getCurrentPosition();
    if (!position) {
      setGeofenceStatus(null);
      return;
    }

    try {
      // Fetch worker's assigned project from Supabase
      let projectLocation = null;
      let projectId = null;
      let projectName = '';
      let geofenceRadius = 100; // default
      let workerFaceImageUrl = null;

      // First try to get worker's assigned project from Supabase
      const { data: workerData, error: workerError } = await supabase
        .from('workers')
        .select('id, face_image_url, project_id, projects(id, name, location_lat, location_lng, geofence_radius)')
        .eq('name', user.name)
        .single();

      if (!workerError && workerData?.projects) {
        const project = workerData.projects;
        if (project.location_lat && project.location_lng) {
          projectLocation = {
            lat: project.location_lat,
            lon: project.location_lng
          };
          projectId = project.id;
          projectName = project.name;
          geofenceRadius = project.geofence_radius || 100;
          setAssignedProject(project);
        }
        workerFaceImageUrl = workerData.face_image_url;
      }

      // Fallback to mock data if no project found
      if (!projectLocation) {
        projectLocation = mockSiteLocations['proj-1'];
        geofenceRadius = projectLocation.radius || 100;
        projectId = '11111111-1111-1111-1111-111111111111';
        projectName = 'Residential Complex - Tower A';
        setUsingMockData(true);
      }

      // Calculate distance to site
      const distance = geolocation.calculateDistance(
        position.latitude,
        position.longitude,
        projectLocation.lat,
        projectLocation.lon
      );
      setDistanceToSite(Math.round(distance));

      // Check if within geofence
      const isInGeofence = distance <= geofenceRadius;
      setGeofenceStatus(isInGeofence ? 'inside' : 'outside');

      if (!isInGeofence) {
        setError(`You are ${Math.round(distance)}m from ${projectName}. Please move within ${geofenceRadius}m of the site to check in.`);
        return;
      }

      // For Workers with registered face, require facial verification
      if (user.role === 'Worker' && workerFaceImageUrl) {
        // Store pending data and open facial capture modal
        setPendingLocation(position);
        setPendingProjectData({ projectId, workerData, workerFaceImageUrl });
        setSelectedWorkerForCheckIn(workerData);
        setIsFacialCheckInOpen(true);
        return;
      }

      // For Site Engineers or workers without face registration, proceed with regular check-in
      await completeCheckIn(position, projectId, null, false);

      setError('');
    } catch (err) {
      setError('Failed to check in. Please try again.');
      setGeofenceStatus(null);
      console.error(err);
    }
  };

  // Complete check-in after facial verification (or directly for site engineers)
  const completeCheckIn = async (position, projectId, faceImageUrl, faceVerified) => {
    const attendanceData = {
      user_id: user.id,
      user_name: user.name,
      role: user.role,
      project_id: projectId,
      location: {
        lat: position.latitude,
        lon: position.longitude,
        accuracy: position.accuracy
      },
      status: 'checked-in',
      face_verified: faceVerified,
      face_image_url: faceImageUrl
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
      // Update worker's current_location in Supabase
      await supabase
        .from('workers')
        .update({
          current_location: {
            lat: position.latitude,
            lon: position.longitude,
            accuracy: position.accuracy
          },
          location_updated_at: new Date().toISOString()
        })
        .eq('name', user.name);

      const result = await api.attendance.checkIn(attendanceData);
      setTodayAttendance(result);
      setIsCheckedIn(true);
    }
  };

  // Handle facial verification for check-in
  const handleFacialCheckIn = async (captureData) => {
    try {
      // Upload the captured face image
      let faceImageUrl = null;
      if (!usingMockData && selectedWorkerForCheckIn) {
        faceImageUrl = await api.faceStorage.uploadFaceImage(
          selectedWorkerForCheckIn.id,
          captureData.blob,
          'checkin'
        );
      }

      // Complete the check-in with facial verification
      await completeCheckIn(
        pendingLocation,
        pendingProjectData.projectId,
        faceImageUrl,
        true // face_verified = true
      );

      // Close modal and clear pending data
      setIsFacialCheckInOpen(false);
      setSelectedWorkerForCheckIn(null);
      setPendingLocation(null);
      setPendingProjectData(null);
      setError('');
    } catch (err) {
      setError('Failed to verify face. Please try again.');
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

  const handleProjectAssignment = async (workerId, projectId) => {
    setAssigningWorker(workerId);
    setAssignmentSuccess('');
    setError('');

    try {
      if (usingMockData) {
        // Update local state for mock data
        setWorkers(prev => prev.map(w =>
          w.id === workerId ? { ...w, project_id: projectId || null } : w
        ));
        setAssignmentSuccess(`Project assignment updated successfully!`);
      } else {
        // Update in Supabase
        await api.workers.assignProject(workerId, projectId || null);

        // Refresh workers data
        const updatedWorkers = await api.workers.getAll();
        if (updatedWorkers && updatedWorkers.length > 0) {
          setWorkers(updatedWorkers);
        }
        setAssignmentSuccess(`Project assignment saved to database!`);
      }

      // Clear success message after 3 seconds
      setTimeout(() => setAssignmentSuccess(''), 3000);
    } catch (err) {
      console.error('Failed to assign project:', err);
      setError('Failed to update project assignment. Please try again.');
    } finally {
      setAssigningWorker(null);
    }
  };

  // Open task modal for a worker
  const openTaskModal = (worker) => {
    setTaskWorker(worker);
    setCurrentTask(worker.daily_task || '');
    setIsTaskModalOpen(true);
  };

  // Save daily task
  const handleTaskSave = async () => {
    if (!taskWorker) return;

    setSavingTask(true);
    setError('');

    try {
      if (usingMockData) {
        // Update local state for mock data
        setWorkers(prev => prev.map(w =>
          w.id === taskWorker.id ? { ...w, daily_task: currentTask } : w
        ));
        setAssignmentSuccess('Daily task saved successfully!');
      } else {
        // Update in Supabase
        await api.workers.update(taskWorker.id, {
          daily_task: currentTask,
          updated_at: new Date().toISOString()
        });

        // Refresh workers data
        const updatedWorkers = await api.workers.getAll();
        if (updatedWorkers && updatedWorkers.length > 0) {
          setWorkers(updatedWorkers);
        }
        setAssignmentSuccess('Daily task saved to database!');
      }

      setIsTaskModalOpen(false);
      setTaskWorker(null);
      setCurrentTask('');

      // Clear success message after 3 seconds
      setTimeout(() => setAssignmentSuccess(''), 3000);
    } catch (err) {
      console.error('Failed to save task:', err);
      setError('Failed to save daily task. Please try again.');
    } finally {
      setSavingTask(false);
    }
  };

  // Handle quick task selection
  const handleQuickTask = (task) => {
    setCurrentTask(prev => prev ? `${prev}\n${task}` : task);
  };

  // Handle adding new worker
  const handleAddWorker = async () => {
    if (!newWorkerName.trim()) {
      setError('Please enter the site engineer name');
      return;
    }

    // Auto-generate username from name if not provided
    const username = newWorkerUsername.trim() || newWorkerName.toLowerCase().replace(/\s+/g, '');
    // Default password if not provided
    const password = newWorkerPassword.trim() || 'worker123';

    setAddingWorker(true);
    setError('');

    try {
      if (usingMockData) {
        // Add to local mock data
        const newWorker = {
          id: `w${Date.now()}`,
          name: newWorkerName.trim(),
          username: username,
          role: 'Site Engineer',
          project_id: null,
          is_active: true
        };
        setWorkers(prev => [...prev, newWorker]);
        setAssignmentSuccess(`Worker "${newWorkerName}" added successfully!`);
      } else {
        // Add to Supabase
        const newWorker = await api.workers.create({
          name: newWorkerName.trim(),
          username: username,
          password: password
        });

        // Refresh workers list
        const updatedWorkers = await api.workers.getAll();
        if (updatedWorkers && updatedWorkers.length > 0) {
          setWorkers(updatedWorkers);
        } else {
          setWorkers(prev => [...prev, newWorker]);
        }
        setAssignmentSuccess(`Worker "${newWorkerName}" added to database!`);
      }

      // Reset form and close modal
      setNewWorkerName('');
      setNewWorkerUsername('');
      setNewWorkerPassword('');
      setIsAddWorkerModalOpen(false);

      // Clear success message after 3 seconds
      setTimeout(() => setAssignmentSuccess(''), 3000);
    } catch (err) {
      console.error('Failed to add worker:', err);
      setError('Failed to add worker. Please try again.');
    } finally {
      setAddingWorker(false);
    }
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
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Site Engineer Management</h1>
            <p className="text-gray-600 mt-1">Monitor site engineers, attendance and their daily reports</p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => setIsAddWorkerModalOpen(true)}
              icon={<UserIcon className="w-4 h-4" />}
            >
              Add Site Engineer
            </Button>
            {usingMockData && (
              <Badge variant="warning">Demo Data</Badge>
            )}
          </div>
        </div>

        {/* Success/Error Messages */}
        {assignmentSuccess && (
          <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <CheckIcon className="w-5 h-5 text-green-600" />
            {assignmentSuccess}
          </div>
        )}
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Site Engineers</p>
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
          <CardTitle>All Site Engineers</CardTitle>
          <CardContent>
            <div className="overflow-x-auto mt-4">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Name</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Assigned Project</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-gray-700">Daily Task</th>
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
                            <FolderIcon className="w-4 h-4 text-gray-400 flex-shrink-0" />
                            <select
                              value={worker.project_id || ''}
                              onChange={(e) => handleProjectAssignment(worker.id, e.target.value)}
                              disabled={assigningWorker === worker.id}
                              className="text-sm border border-gray-300 rounded-lg px-2 py-1.5 bg-white focus:ring-2 focus:ring-primary-500 focus:border-primary-500 disabled:bg-gray-100 disabled:cursor-wait min-w-[180px]"
                            >
                              <option value="">-- Unassigned --</option>
                              {activeProjects.map((project) => (
                                <option key={project.id} value={project.id}>
                                  {project.name}
                                </option>
                              ))}
                            </select>
                            {assigningWorker === worker.id && (
                              <Loader className="w-4 h-4" />
                            )}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2">
                            <Button
                              onClick={() => openTaskModal(worker)}
                              variant="outline"
                              size="sm"
                              className="!py-1 !px-2"
                            >
                              📝 Note
                            </Button>
                            {worker.current_location ? (
                              <div className="flex items-center gap-1">
                                {/* Fresh location indicator (updated within 30 mins) */}
                                {worker.location_updated_at &&
                                  (new Date() - new Date(worker.location_updated_at)) < 30 * 60 * 1000 && (
                                    <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Location recently updated"></span>
                                  )}
                                <span className="text-xs text-gray-600" title={`Updated: ${worker.location_updated_at ? new Date(worker.location_updated_at).toLocaleString() : 'N/A'}`}>
                                  📍 {worker.current_location.lat?.toFixed(4)}, {worker.current_location.lon?.toFixed(4)}
                                </span>
                              </div>
                            ) : (
                              <span className="text-xs text-gray-400">📍 Unknown</span>
                            )}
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
                <p className="text-gray-500">No DPRs submitted by this site engineer yet</p>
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
                      <span>Site Engineers: {dpr.labor_count || dpr.laborCount}</span>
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

        {/* Task Assignment Modal */}
        <Modal
          isOpen={isTaskModalOpen}
          onClose={() => {
            setIsTaskModalOpen(false);
            setTaskWorker(null);
            setCurrentTask('');
          }}
          title={`Assign Daily Task - ${taskWorker?.name}`}
          size="md"
        >
          <div className="space-y-4">
            {/* Quick Task Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Quick Select Task
              </label>
              <select
                onChange={(e) => {
                  if (e.target.value) {
                    handleQuickTask(e.target.value);
                    e.target.value = '';
                  }
                }}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              >
                <option value="">-- Select a predefined task --</option>
                {predefinedTasks.map((task, index) => (
                  <option key={index} value={task}>
                    {task}
                  </option>
                ))}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Select to add to the task description below
              </p>
            </div>

            {/* Custom Task Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Task Description
              </label>
              <textarea
                value={currentTask}
                onChange={(e) => setCurrentTask(e.target.value)}
                placeholder="Enter the daily task for this site engineer..."
                rows={4}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500 resize-none"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                onClick={() => {
                  setIsTaskModalOpen(false);
                  setTaskWorker(null);
                  setCurrentTask('');
                }}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={handleTaskSave}
                disabled={savingTask}
                variant="primary"
              >
                {savingTask ? 'Saving...' : 'Save Task'}
              </Button>
            </div>
          </div>
        </Modal>

        {/* Add Worker Modal */}
        <Modal
          isOpen={isAddWorkerModalOpen}
          onClose={() => {
            setIsAddWorkerModalOpen(false);
            setNewWorkerName('');
            setNewWorkerUsername('');
            setNewWorkerPassword('');
            setError('');
          }}
          title="Add New Site Engineer"
          size="md"
        >
          <div className="space-y-4">
            {/* Worker Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={newWorkerName}
                onChange={(e) => setNewWorkerName(e.target.value)}
                placeholder="Enter full name (e.g., Ramesh Kumar)"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
            </div>

            {/* Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Username
              </label>
              <input
                type="text"
                value={newWorkerUsername}
                onChange={(e) => setNewWorkerUsername(e.target.value)}
                placeholder="Auto-generated from name if left empty"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Used for login. Leave empty to auto-generate from name.
              </p>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="text"
                value={newWorkerPassword}
                onChange={(e) => setNewWorkerPassword(e.target.value)}
                placeholder="Default: worker123"
                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
              />
              <p className="text-xs text-gray-500 mt-1">
                Leave empty for default password: worker123
              </p>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                onClick={() => {
                  setIsAddWorkerModalOpen(false);
                  setNewWorkerName('');
                  setNewWorkerUsername('');
                  setNewWorkerPassword('');
                  setError('');
                }}
                variant="outline"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAddWorker}
                disabled={addingWorker || !newWorkerName.trim()}
                variant="primary"
              >
                {addingWorker ? 'Adding...' : 'Add Site Engineer'}
              </Button>
            </div>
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

            {/* Geofence Status Indicator */}
            {geofenceStatus && (
              <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${geofenceStatus === 'checking'
                ? 'bg-yellow-50 border border-yellow-200'
                : geofenceStatus === 'inside'
                  ? 'bg-green-50 border border-green-200'
                  : 'bg-red-50 border border-red-200'
                }`}>
                <div className="flex items-center gap-3">
                  {geofenceStatus === 'checking' ? (
                    <>
                      <Loader className="w-5 h-5 text-yellow-600" />
                      <span className="text-yellow-800 font-medium">Checking your location against site boundary...</span>
                    </>
                  ) : geofenceStatus === 'inside' ? (
                    <>
                      <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                      <div>
                        <span className="text-green-800 font-medium">✓ Within Site Boundary</span>
                        {distanceToSite !== null && (
                          <span className="text-green-600 text-xs ml-2">({distanceToSite}m from site center)</span>
                        )}
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                      <div>
                        <span className="text-red-800 font-medium">✗ Outside Site Boundary</span>
                        {distanceToSite !== null && assignedProject && (
                          <span className="text-red-600 text-xs ml-2">
                            ({distanceToSite}m away, need to be within {assignedProject.geofence_radius || 100}m)
                          </span>
                        )}
                      </div>
                    </>
                  )}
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

      {/* Facial Check-In Modal */}
      <FacialCapture
        isOpen={isFacialCheckInOpen}
        onClose={() => {
          setIsFacialCheckInOpen(false);
          setSelectedWorkerForCheckIn(null);
          setPendingLocation(null);
          setPendingProjectData(null);
          setGeofenceStatus(null);
        }}
        onCapture={handleFacialCheckIn}
        mode="verify"
        workerName={user?.name || 'Worker'}
        referenceImage={pendingProjectData?.workerFaceImageUrl}
      />
    </div>
  );
};

export default Attendance;
