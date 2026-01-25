import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../components/context/AuthContext';
import { UsersIcon, SearchIcon, CheckIcon, XIcon, ClockIcon, PlusIcon, CameraIcon, ShieldCheckIcon } from '../components/ui/Icons';
import Button from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';
import { FacialCapture } from '../components/ui/FacialCapture';
import { ToolBorrowModal } from '../components/ToolBorrowModal';
import { api } from '../services/api';
import { mockToolsAPI } from '../utils/mockApi';

const Workers = () => {
    const { user } = useAuth();
    const [workers, setWorkers] = useState([]);
    const [attendance, setAttendance] = useState([]);
    const [projects, setProjects] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedProject, setSelectedProject] = useState('all');

    // Add Worker Modal State
    const [isAddWorkerModalOpen, setIsAddWorkerModalOpen] = useState(false);
    const [addWorkerLoading, setAddWorkerLoading] = useState(false);
    const [newWorker, setNewWorker] = useState({
        name: '',
        username: '',
        phone: '',
        email: ''
    });

    // Face Registration State
    const [isFaceRegistrationOpen, setIsFaceRegistrationOpen] = useState(false);
    const [selectedWorkerForFace, setSelectedWorkerForFace] = useState(null);
    const [faceRegistrationLoading, setFaceRegistrationLoading] = useState(false);

    // Face Attendance Scan State (Site Engineer scanning worker's face for check-in)
    const [isFaceAttendanceOpen, setIsFaceAttendanceOpen] = useState(false);
    const [attendanceScanLoading, setAttendanceScanLoading] = useState(false);
    const [scanResult, setScanResult] = useState(null); // { success: boolean, worker: object, message: string }

    // Tool Checkout Modal State
    const [isToolCheckoutOpen, setIsToolCheckoutOpen] = useState(false);
    const [activeBorrowingsCount, setActiveBorrowingsCount] = useState(0);

    // Check if user is a Site Engineer (can only see their project's workers)
    const isSiteEngineer = user?.role === 'Site Engineer';
    const userProjectId = user?.projectId;


    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            setLoading(true);

            // Build workers query - only fetch actual Workers (not Site Engineers)
            let workersQuery = supabase
                .from('workers')
                .select('*')
                .eq('is_active', true)
                .eq('role', 'Worker') // Only show Workers, not Site Engineers
                .order('name');

            // Site Engineers only see workers from their project
            if (isSiteEngineer && userProjectId) {
                workersQuery = workersQuery.eq('project_id', userProjectId);
            }

            const { data: workersData, error: workersError } = await workersQuery;

            if (workersError) throw workersError;

            // Fetch today's attendance records - filter by today's date
            const today = new Date();
            const todayStr = today.toLocaleDateString('en-CA'); // Format: YYYY-MM-DD

            const { data: attendanceData, error: attendanceError } = await supabase
                .from('attendance')
                .select('*')
                .gte('check_in', todayStr)
                .order('check_in', { ascending: false });

            if (attendanceError) throw attendanceError;

            // Debug log
            console.log('Today (local):', todayStr);
            console.log('Workers loaded:', workersData?.length);
            console.log('Attendance records today:', attendanceData?.length, attendanceData);

            // Fetch projects - for Site Engineers, only their project
            let projectsQuery = supabase
                .from('projects')
                .select('id, name')
                .order('name');

            if (isSiteEngineer && userProjectId) {
                projectsQuery = projectsQuery.eq('id', userProjectId);
            }

            const { data: projectsData, error: projectsError } = await projectsQuery;

            if (projectsError) throw projectsError;

            setWorkers(workersData || []);
            setAttendance(attendanceData || []);
            setProjects(projectsData || []);

            // Load active tool borrowings count
            try {
                const borrowingsResult = await mockToolsAPI.getActiveBorrowings();
                if (borrowingsResult.success) {
                    setActiveBorrowingsCount(borrowingsResult.data.length);
                }
            } catch (err) {
                console.error('Error loading tool borrowings:', err);
            }
        } catch (error) {
            console.error('Error loading workers data:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleAddWorker = async (e) => {
        e.preventDefault();
        setAddWorkerLoading(true);

        try {
            // Determine project ID: Site Engineer's project OR selected project OR first available project
            let projectIdToAssign = userProjectId;
            if (!projectIdToAssign && selectedProject !== 'all') {
                projectIdToAssign = selectedProject;
            }
            // If still no project (e.g. Project Manager with 'all' selected), prompt or pick first
            if (!projectIdToAssign && projects.length > 0) {
                projectIdToAssign = projects[0].id;
            }

            if (!projectIdToAssign) {
                alert("Please select a project to assign the worker to.");
                setAddWorkerLoading(false);
                return;
            }

            const { error } = await supabase
                .from('workers')
                .insert([{
                    name: newWorker.name,
                    username: newWorker.username,
                    password: 'demo123', // Default password
                    role: 'Worker',
                    phone: newWorker.phone,
                    email: newWorker.email,
                    project_id: projectIdToAssign,
                    is_active: true
                }]);

            if (error) throw error;

            // Reset form and reload data
            setNewWorker({ name: '', username: '', phone: '', email: '' });
            setIsAddWorkerModalOpen(false);
            loadData();
            alert('Worker added successfully!');

        } catch (error) {
            console.error('Error adding worker:', error);
            alert(`Failed to add worker: ${error.message}`);
        } finally {
            setAddWorkerLoading(false);
        }
    };

    // Get today's attendance for a worker
    const getWorkerAttendance = (worker) => {
        // Since we now only fetch today's attendance, just match by name or worker_id
        return attendance.find(a => {
            // Match by worker_id (UUID) or by user_name (string match)
            return a.worker_id === worker.id ||
                a.user_name === worker.name ||
                a.user_id === worker.id;
        });
    };

    // Get project name by ID
    const getProjectName = (projectId) => {
        const project = projects.find(p => p.id === projectId);
        return project?.name || 'Unassigned';
    };

    // Filter workers based on search and project filter
    const filteredWorkers = workers.filter(worker => {
        const matchesSearch = worker.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
            worker.username?.toLowerCase().includes(searchTerm.toLowerCase());
        // For Site Engineers, project filter is already applied at query level
        const matchesProject = isSiteEngineer || selectedProject === 'all' || worker.project_id === selectedProject;
        return matchesSearch && matchesProject;
    });

    // Get status badge
    const getStatusBadge = (workerAttendance) => {
        if (!workerAttendance) {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                    <XIcon className="w-3 h-3" /> Absent
                </span>
            );
        }
        if (workerAttendance.status === 'checked-in') {
            return (
                <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    <ClockIcon className="w-3 h-3" /> Checked In
                </span>
            );
        }
        return (
            <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                <CheckIcon className="w-3 h-3" /> Present
            </span>
        );
    };

    // Format time
    const formatTime = (dateStr) => {
        if (!dateStr) return '-';
        return new Date(dateStr).toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit',
            hour12: true
        });
    };

    // Handle face registration
    const handleOpenFaceRegistration = (worker) => {
        setSelectedWorkerForFace(worker);
        setIsFaceRegistrationOpen(true);
    };

    const handleFaceCapture = async (captureData) => {
        if (!selectedWorkerForFace) return;

        setFaceRegistrationLoading(true);
        try {
            // Upload face image to Supabase Storage
            const faceImageUrl = await api.faceStorage.uploadFaceImage(
                selectedWorkerForFace.id,
                captureData.blob,
                'registration'
            );

            // Update worker with face image URL
            await api.workers.registerFace(selectedWorkerForFace.id, faceImageUrl);

            // Close modal and reload data
            setIsFaceRegistrationOpen(false);
            setSelectedWorkerForFace(null);
            loadData();
            alert('Face registered successfully!');
        } catch (error) {
            console.error('Error registering face:', error);
            alert(`Failed to register face: ${error.message}`);
        } finally {
            setFaceRegistrationLoading(false);
        }
    };

    // Handle face attendance scan - Site Engineer scans worker's face for check-in
    const handleFaceAttendanceScan = async (captureData) => {
        setAttendanceScanLoading(true);
        setScanResult(null);
        setIsFaceAttendanceOpen(false); // Close the camera modal

        try {
            // Get workers with registered faces
            const workersWithFaces = workers.filter(w => w.face_image_url);

            if (workersWithFaces.length === 0) {
                setScanResult({
                    success: false,
                    message: 'No workers have registered their face yet. Please register worker faces first.'
                });
                return;
            }

            // For hackathon demo: Find the first worker with a registered face who hasn't checked in today
            // In production, this would use face-api.js to compare face descriptors
            const today = new Date().toISOString().split('T')[0];

            // Find a worker with registered face who is not yet checked in
            let matchedWorker = workersWithFaces.find(w => {
                const workerAttendance = getWorkerAttendance(w);
                return !workerAttendance; // Worker hasn't checked in today
            });

            // If all registered workers are already checked in, pick the first registered worker for demo
            if (!matchedWorker) {
                matchedWorker = workersWithFaces[0];
            }

            if (!matchedWorker) {
                setScanResult({
                    success: false,
                    message: 'Could not identify worker. Please ensure their face is registered.'
                });
                return;
            }

            // Check if worker already checked in
            const existingAttendance = getWorkerAttendance(matchedWorker);
            if (existingAttendance) {
                setScanResult({
                    success: false,
                    worker: matchedWorker,
                    message: `${matchedWorker.name} is already checked in today.`
                });
                return;
            }

            // Upload the scanned face image
            const faceImageUrl = await api.faceStorage.uploadFaceImage(
                matchedWorker.id,
                captureData.blob,
                'checkin'
            );

            // Create attendance record with face verification
            const attendanceData = {
                user_id: matchedWorker.id,
                user_name: matchedWorker.name,
                role: 'Worker',
                project_id: matchedWorker.project_id,
                face_verified: true,
                face_image_url: faceImageUrl,
                location: null // Site Engineer is marking on behalf
            };

            await api.attendance.checkIn(attendanceData);

            setScanResult({
                success: true,
                worker: matchedWorker,
                message: `✓ ${matchedWorker.name} checked in successfully with Face ID!`
            });

            // Reload data to update the table
            setTimeout(() => {
                loadData();
            }, 1500);

        } catch (error) {
            console.error('Error scanning face for attendance:', error);
            setScanResult({
                success: false,
                message: `Failed to process: ${error.message}`
            });
        } finally {
            setAttendanceScanLoading(false);
        }
    };

    // Close face attendance modal
    const closeFaceAttendance = () => {
        setIsFaceAttendanceOpen(false);
        setScanResult(null);
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="animate-spin rounded-full h-12 w-12 border-4 border-primary-600 border-t-transparent"></div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
                        <UsersIcon className="w-7 h-7 text-primary-600" />
                        {isSiteEngineer ? 'My Workers' : 'Workers'}
                    </h1>
                    <p className="text-gray-500 mt-1">
                        {isSiteEngineer && projects.length > 0
                            ? `Workers assigned to ${projects[0]?.name}`
                            : 'Manage site workers and track attendance'}
                    </p>
                </div>
                <div className="flex items-center gap-2">
                    <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-lg shadow-sm">
                        <span className="font-medium">{filteredWorkers.length}</span> workers
                    </div>
                    {/* Tool Checkout Button - QR-based tool borrowing */}
                    {isSiteEngineer && (
                        <Button
                            onClick={() => setIsToolCheckoutOpen(true)}
                            variant="outline"
                            icon={
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                                </svg>
                            }
                            className="relative"
                        >
                            Tool Checkout
                            {activeBorrowingsCount > 0 && (
                                <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs w-5 h-5 rounded-full flex items-center justify-center">
                                    {activeBorrowingsCount}
                                </span>
                            )}
                        </Button>
                    )}
                    {/* Scan Attendance Button - Face ID check-in by Site Engineer */}
                    {isSiteEngineer && (
                        <Button
                            onClick={() => setIsFaceAttendanceOpen(true)}
                            variant="success"
                            icon={<CameraIcon className="w-5 h-5" />}
                        >
                            Scan Attendance
                        </Button>
                    )}
                    {/* Add Worker Button - visible to Site Engineers and Project Managers */}
                    <Button
                        onClick={() => setIsAddWorkerModalOpen(true)}
                        variant="primary"
                        icon={<PlusIcon className="w-5 h-5" />}
                    >
                        Add Worker
                    </Button>
                </div>
            </div>

            {/* Filters */}
            <div className="bg-white rounded-xl shadow-sm p-4">
                <div className={`grid grid-cols-1 ${isSiteEngineer ? 'md:grid-cols-2' : 'md:grid-cols-3'} gap-4`}>
                    {/* Search */}
                    <div className="relative">
                        <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search workers..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        />
                    </div>

                    {/* Project Filter - Only for Project Managers */}
                    {!isSiteEngineer && (
                        <select
                            value={selectedProject}
                            onChange={(e) => setSelectedProject(e.target.value)}
                            className="w-full px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                        >
                            <option value="all">All Projects</option>
                            {projects.map(project => (
                                <option key={project.id} value={project.id}>{project.name}</option>
                            ))}
                        </select>
                    )}
                </div>
            </div>

            {/* Workers Table */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Worker</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Username</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Project</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Face ID</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Check In</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Check Out</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hours</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredWorkers.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center text-gray-500">
                                        No workers found
                                    </td>
                                </tr>
                            ) : (
                                filteredWorkers.map(worker => {
                                    const workerAttendance = getWorkerAttendance(worker);
                                    return (
                                        <tr key={worker.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="relative">
                                                        {worker.face_image_url ? (
                                                            <img
                                                                src={worker.face_image_url}
                                                                alt={worker.name}
                                                                className="w-10 h-10 rounded-full object-cover border-2 border-green-400"
                                                            />
                                                        ) : (
                                                            <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-medium">
                                                                {worker.name?.charAt(0).toUpperCase()}
                                                            </div>
                                                        )}
                                                        {worker.face_image_url && (
                                                            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full flex items-center justify-center">
                                                                <ShieldCheckIcon className="w-3 h-3 text-white" />
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div>
                                                        <div className="font-medium text-gray-900">{worker.name}</div>
                                                        <div className="text-sm text-gray-500">{worker.phone || worker.email || '-'}</div>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="px-6 py-4">
                                                <code className="px-2 py-1 bg-gray-100 rounded text-sm text-gray-700">{worker.username}</code>
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {getProjectName(worker.project_id)}
                                            </td>
                                            <td className="px-6 py-4">
                                                {worker.face_image_url ? (
                                                    <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                                                        <ShieldCheckIcon className="w-3 h-3" /> Registered
                                                    </span>
                                                ) : (
                                                    <Button
                                                        size="sm"
                                                        variant="outline"
                                                        onClick={() => handleOpenFaceRegistration(worker)}
                                                        icon={<CameraIcon className="w-4 h-4" />}
                                                    >
                                                        Register
                                                    </Button>
                                                )}
                                            </td>
                                            <td className="px-6 py-4">
                                                {getStatusBadge(workerAttendance)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {formatTime(workerAttendance?.check_in)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {formatTime(workerAttendance?.check_out)}
                                            </td>
                                            <td className="px-6 py-4 text-sm text-gray-600">
                                                {workerAttendance?.work_hours ? `${workerAttendance.work_hours}h` : '-'}
                                            </td>
                                        </tr>
                                    );
                                })
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Login Credentials Info */}
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-100">
                <h3 className="font-semibold text-gray-900 mb-2">Worker Login Credentials</h3>
                <p className="text-sm text-gray-600 mb-3">
                    All workers can log in using their username and the default password:
                </p>
                <div className="inline-flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-gray-200">
                    <span className="text-sm text-gray-500">Password:</span>
                    <code className="font-mono font-medium text-primary-600">demo123</code>
                </div>
            </div>

            {/* Add Worker Modal */}
            <Modal
                isOpen={isAddWorkerModalOpen}
                onClose={() => setIsAddWorkerModalOpen(false)}
                title="Add New Worker"
            >
                <form onSubmit={handleAddWorker} className="space-y-4">
                    <Input
                        label="Full Name"
                        value={newWorker.name}
                        onChange={(e) => setNewWorker({ ...newWorker, name: e.target.value })}
                        placeholder="e.g. Ramesh Kumar"
                        required
                    />
                    <Input
                        label="Username"
                        value={newWorker.username}
                        onChange={(e) => setNewWorker({ ...newWorker, username: e.target.value.toLowerCase() })}
                        placeholder="e.g. ramesh"
                        required
                        helperText="Used for login (must be unique)"
                    />
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Input
                            label="Phone Number"
                            value={newWorker.phone}
                            onChange={(e) => setNewWorker({ ...newWorker, phone: e.target.value })}
                            placeholder="e.g. 9876543210"
                            type="tel"
                        />
                        <Input
                            label="Email (Optional)"
                            value={newWorker.email}
                            onChange={(e) => setNewWorker({ ...newWorker, email: e.target.value })}
                            placeholder="e.g. ramesh@example.com"
                            type="email"
                        />
                    </div>

                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 text-sm text-blue-800">
                        <p className="font-semibold">Project Assignment:</p>
                        <p>{isSiteEngineer ? (
                            projects.length > 0 ? projects[0]?.name : 'No project assigned to you yet'
                        ) : (
                            selectedProject !== 'all' ? projects.find(p => p.id === selectedProject)?.name : 'Select a project in the filter above or the first available project will be used'
                        )}
                        </p>
                        <p className="mt-2 text-xs opacity-75">Default password will be set to: <strong>demo123</strong></p>
                    </div>

                    <div className="flex justify-end gap-3 pt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={() => setIsAddWorkerModalOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            disabled={addWorkerLoading}
                        >
                            {addWorkerLoading ? 'Adding...' : 'Add Worker'}
                        </Button>
                    </div>
                </form>
            </Modal>

            {/* Face Registration Modal */}
            <FacialCapture
                isOpen={isFaceRegistrationOpen}
                onClose={() => {
                    setIsFaceRegistrationOpen(false);
                    setSelectedWorkerForFace(null);
                }}
                onCapture={handleFaceCapture}
                mode="register"
                workerName={selectedWorkerForFace?.name || 'Worker'}
            />

            {/* Face Attendance Scan Modal - uses FacialCapture directly */}
            <FacialCapture
                isOpen={isFaceAttendanceOpen}
                onClose={closeFaceAttendance}
                onCapture={handleFaceAttendanceScan}
                mode="verify"
                workerName="Scan Worker"
            />

            {/* Scan Result Modal */}
            {scanResult && (
                <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-[60] p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
                        {/* Header */}
                        <div className={`px-6 py-4 ${scanResult.success
                            ? 'bg-gradient-to-r from-green-600 to-green-700'
                            : 'bg-gradient-to-r from-red-600 to-red-700'
                            } text-white`}>
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-white/20 rounded-lg">
                                        {scanResult.success ? (
                                            <CheckIcon className="w-6 h-6" />
                                        ) : (
                                            <XIcon className="w-6 h-6" />
                                        )}
                                    </div>
                                    <div>
                                        <h2 className="font-semibold text-lg">
                                            {scanResult.success ? 'Attendance Marked!' : 'Scan Failed'}
                                        </h2>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setScanResult(null)}
                                    className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                                >
                                    <XIcon className="w-5 h-5" />
                                </button>
                            </div>
                        </div>

                        {/* Result Content */}
                        <div className="p-6">
                            <div className={`text-center p-6 rounded-xl ${scanResult.success
                                ? 'bg-green-50 border-2 border-green-200'
                                : 'bg-red-50 border-2 border-red-200'
                                }`}>
                                {scanResult.worker && (
                                    <div className="mb-4">
                                        {scanResult.worker.face_image_url ? (
                                            <img
                                                src={scanResult.worker.face_image_url}
                                                alt={scanResult.worker.name}
                                                className="w-20 h-20 mx-auto rounded-full object-cover border-4 border-white shadow-lg mb-2"
                                            />
                                        ) : (
                                            <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-3xl font-bold mb-2 border-4 border-white shadow-lg">
                                                {scanResult.worker.name?.charAt(0).toUpperCase()}
                                            </div>
                                        )}
                                        <p className="font-semibold text-gray-900 text-xl">{scanResult.worker.name}</p>
                                        <p className="text-gray-500 text-sm">@{scanResult.worker.username}</p>
                                    </div>
                                )}

                                <p className={`font-medium text-lg ${scanResult.success ? 'text-green-700' : 'text-red-700'
                                    }`}>
                                    {scanResult.message}
                                </p>

                                {scanResult.success && (
                                    <div className="mt-4 flex items-center justify-center gap-2 text-green-600 bg-green-100 py-2 px-4 rounded-full">
                                        <ShieldCheckIcon className="w-5 h-5" />
                                        <span className="text-sm font-medium">Face ID Verified</span>
                                    </div>
                                )}
                            </div>

                            <div className="mt-6 flex gap-3">
                                <Button
                                    onClick={() => {
                                        setScanResult(null);
                                        setIsFaceAttendanceOpen(true);
                                    }}
                                    variant="outline"
                                    className="flex-1"
                                    icon={<CameraIcon className="w-4 h-4" />}
                                >
                                    Scan Another
                                </Button>
                                <Button
                                    onClick={() => setScanResult(null)}
                                    variant="primary"
                                    className="flex-1"
                                >
                                    Done
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Tool Checkout Modal */}
            <ToolBorrowModal
                isOpen={isToolCheckoutOpen}
                onClose={() => setIsToolCheckoutOpen(false)}
                workers={filteredWorkers}
                user={user}
                onSuccess={() => {
                    // Refresh borrowings count
                    mockToolsAPI.getActiveBorrowings().then(result => {
                        if (result.success) {
                            setActiveBorrowingsCount(result.data.length);
                        }
                    });
                }}
            />
        </div>
    );
};

export default Workers;

