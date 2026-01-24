import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useAuth } from '../components/context/AuthContext';
import { UsersIcon, SearchIcon, CheckIcon, XIcon, ClockIcon, PlusIcon } from '../components/ui/Icons';
import Button from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { Input } from '../components/ui/Input';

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

            // Fetch attendance records
            const { data: attendanceData, error: attendanceError } = await supabase
                .from('attendance')
                .select('*')
                .order('check_in', { ascending: false });

            if (attendanceError) throw attendanceError;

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
        const today = new Date().toISOString().split('T')[0];
        return attendance.find(a => {
            // Match by worker_id or by user_name
            const isMatch = a.worker_id === worker.id || a.user_name === worker.name;
            // Check if it's today's record
            const recordDate = a.check_in?.split('T')[0] || a.created_at?.split('T')[0];
            return isMatch && recordDate === today;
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
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Status</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Check In</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Check Out</th>
                                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-600 uppercase tracking-wider">Hours</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {filteredWorkers.length === 0 ? (
                                <tr>
                                    <td colSpan={7} className="px-6 py-12 text-center text-gray-500">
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
                                                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-medium">
                                                        {worker.name?.charAt(0).toUpperCase()}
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
        </div>
    );
};

export default Workers;

