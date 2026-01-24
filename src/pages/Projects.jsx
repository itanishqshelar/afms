import React, { useState, useEffect } from 'react';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { Loader } from '../components/ui/Loader';
import { FolderIcon, CheckIcon, AlertIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { api } from '../services/api';
import TaskFormModal from '../components/TaskFormModal';
import ProjectFormModal from '../components/ProjectFormModal';

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  // Task management state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [deleteConfirmTask, setDeleteConfirmTask] = useState(null);
  const [actionLoading, setActionLoading] = useState(false);

  // Project management state
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState(null);
  const [deleteConfirmProject, setDeleteConfirmProject] = useState(null);

  // Fetch projects and tasks
  const fetchData = async () => {
    try {
      setLoading(true);
      const [projectsData, tasksData] = await Promise.all([
        api.projects.getAll(),
        api.tasks.getAll()
      ]);
      setProjects(projectsData || []);
      setTasks(tasksData || []);
    } catch (err) {
      console.error('Failed to fetch data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const filteredProjects = filterStatus === 'all'
    ? projects
    : projects.filter(p => p.status === filterStatus);

  const getProjectTasks = (projectId) => {
    return tasks.filter(t => (t.project_id || t.projectId) === projectId);
  };

  const getTaskStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'in-progress':
        return 'info';
      case 'pending':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Helper to get property with snake_case or camelCase fallback
  const getProp = (obj, snakeCase, camelCase) => obj[snakeCase] ?? obj[camelCase];

  // Calculate project progress based on tasks
  const calculateProjectProgress = (projectId) => {
    const projectTasks = getProjectTasks(projectId);
    if (projectTasks.length === 0) return 0;
    return Math.round(projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / projectTasks.length);
  };

  // Add new task
  const handleAddTask = async (taskData) => {
    setActionLoading(true);
    try {
      const newTask = await api.tasks.create(taskData);
      setTasks(prev => [newTask, ...prev]);

      // Recalculate project progress
      const updatedProject = await api.tasks.updateProjectProgress(taskData.project_id);
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));

      // Update selected project if it's the one being modified
      if (selectedProject && selectedProject.id === updatedProject.id) {
        setSelectedProject(updatedProject);
      }
    } catch (err) {
      console.error('Error adding task:', err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Edit task
  const handleEditTask = async (taskData) => {
    setActionLoading(true);
    try {
      const updatedTask = await api.tasks.update(editingTask.id, taskData);
      setTasks(prev => prev.map(t => t.id === updatedTask.id ? updatedTask : t));

      // Recalculate project progress
      const projectId = taskData.project_id || editingTask.project_id;
      const updatedProject = await api.tasks.updateProjectProgress(projectId);
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));

      // Update selected project if it's the one being modified
      if (selectedProject && selectedProject.id === updatedProject.id) {
        setSelectedProject(updatedProject);
      }

      setEditingTask(null);
    } catch (err) {
      console.error('Error editing task:', err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Delete task
  const handleDeleteTask = async (task) => {
    setActionLoading(true);
    try {
      await api.tasks.delete(task.id);
      setTasks(prev => prev.filter(t => t.id !== task.id));

      // Recalculate project progress
      const projectId = task.project_id || task.projectId;
      const updatedProject = await api.tasks.updateProjectProgress(projectId);
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));

      // Update selected project if it's the one being modified
      if (selectedProject && selectedProject.id === updatedProject.id) {
        setSelectedProject(updatedProject);
      }

      setDeleteConfirmTask(null);
    } catch (err) {
      console.error('Error deleting task:', err);
    } finally {
      setActionLoading(false);
    }
  };

  // Open modal for adding new task
  const openAddTaskModal = () => {
    setEditingTask(null);
    setTaskModalOpen(true);
  };

  // Open modal for editing task
  const openEditTaskModal = (task) => {
    setEditingTask(task);
    setTaskModalOpen(true);
  };

  // Add new project
  const handleAddProject = async (projectData) => {
    setActionLoading(true);
    try {
      const newProject = await api.projects.create(projectData);
      setProjects(prev => [newProject, ...prev]);
    } catch (err) {
      console.error('Error adding project:', err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Edit project
  const handleEditProject = async (projectData) => {
    setActionLoading(true);
    try {
      const updatedProject = await api.projects.update(editingProject.id, projectData);
      setProjects(prev => prev.map(p => p.id === updatedProject.id ? updatedProject : p));

      // Update selected project if it's the one being modified
      if (selectedProject && selectedProject.id === updatedProject.id) {
        setSelectedProject(updatedProject);
      }

      setEditingProject(null);
    } catch (err) {
      console.error('Error editing project:', err);
      throw err;
    } finally {
      setActionLoading(false);
    }
  };

  // Open modal for adding new project
  const openAddProjectModal = () => {
    setEditingProject(null);
    setProjectModalOpen(true);
  };

  // Open modal for editing project
  const openEditProjectModal = (project) => {
    setEditingProject(project);
    setProjectModalOpen(true);
  };

  // Delete project
  const handleDeleteProject = async (project) => {
    setActionLoading(true);
    try {
      await api.projects.delete(project.id);
      setProjects(prev => prev.filter(p => p.id !== project.id));

      // Close the project details modal
      setSelectedProject(null);
      setDeleteConfirmProject(null);
    } catch (err) {
      console.error('Error deleting project:', err);
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading projects...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Projects</h1>
          <p className="text-gray-600 mt-1">Manage and track project progress</p>
        </div>
        <button
          onClick={openAddProjectModal}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white font-medium rounded-xl hover:from-primary-700 hover:to-primary-800 transition-all shadow-lg shadow-primary-500/25 hover:shadow-xl hover:shadow-primary-500/30 hover:-translate-y-0.5"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Project
        </button>
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'active', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${filterStatus === status
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      {/* Projects Grid */}
      {filteredProjects.length === 0 ? (
        <Card>
          <div className="text-center py-8">
            <FolderIcon className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No projects found</p>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredProjects.map((project) => {
            const projectTasks = getProjectTasks(project.id);
            const completedTasks = projectTasks.filter(t => t.status === 'completed').length;
            const budget = project.budget || 0;
            const spent = project.spent || 0;
            const siteEngineer = getProp(project, 'site_engineer', 'siteEngineer');
            const startDate = getProp(project, 'start_date', 'startDate');
            const estimatedEndDate = getProp(project, 'estimated_end_date', 'estimatedEndDate');
            // Use calculated progress from tasks or fallback to stored progress
            const displayProgress = projectTasks.length > 0 ? calculateProjectProgress(project.id) : (project.progress || 0);

            return (
              <Card key={project.id} hover onClick={() => setSelectedProject(project)}>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 text-lg">{project.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{project.code}</p>
                  </div>
                  <StatusBadge status={project.status} />
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 mb-4">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span>{project.location}</span>
                </div>

                {/* Progress */}
                <div className="mb-4">
                  <ProgressBar
                    percentage={displayProgress}
                    color={displayProgress >= 75 ? 'success' : displayProgress >= 40 ? 'primary' : 'warning'}
                  />
                </div>

                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600">Budget</p>
                    <p className="text-sm font-semibold text-gray-900">{formatCurrency(budget)}</p>
                    <p className="text-xs text-gray-500">Spent: {formatCurrency(spent)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Tasks</p>
                    <p className="text-sm font-semibold text-gray-900">{completedTasks} / {projectTasks.length}</p>
                    <p className="text-xs text-gray-500">Completed</p>
                  </div>
                </div>

                {/* Timeline */}
                <div className="pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>Start: {formatDate(startDate, 'short')}</span>
                    <span>End: {formatDate(estimatedEndDate, 'short')}</span>
                  </div>
                </div>

                {/* Site Engineer */}
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                    <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <span className="text-gray-700">{siteEngineer}</span>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3">
                    <h3 className="text-xl font-semibold text-gray-900">{selectedProject.name}</h3>
                    <StatusBadge status={selectedProject.status} />
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{selectedProject.code}</p>
                </div>
                <div className="flex items-center gap-2">
                  {/* Edit Button */}
                  <button
                    onClick={() => {
                      setSelectedProject(null);
                      openEditProjectModal(selectedProject);
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-primary-600 hover:bg-primary-50 rounded-lg font-medium transition-colors"
                    title="Edit project"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                    </svg>
                    <span className="hidden sm:inline">Edit</span>
                  </button>
                  {/* Delete Button */}
                  <button
                    onClick={() => setDeleteConfirmProject(selectedProject)}
                    className="flex items-center gap-1.5 px-3 py-1.5 text-red-600 hover:bg-red-50 rounded-lg font-medium transition-colors"
                    title="Delete project"
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span className="hidden sm:inline">Delete</span>
                  </button>
                  {/* Close Button */}
                  <button
                    onClick={() => setSelectedProject(null)}
                    className="text-gray-400 hover:text-gray-600 p-1.5 hover:bg-gray-100 rounded-lg transition-colors ml-2"
                  >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Content */}
              <div className="px-6 py-4 max-h-[70vh] overflow-y-auto">
                {/* Project Info */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                  <div>
                    <p className="text-sm text-gray-600">Client</p>
                    <p className="font-medium text-gray-900">{selectedProject.client}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Site Engineer</p>
                    <p className="font-medium text-gray-900">{getProp(selectedProject, 'site_engineer', 'siteEngineer')}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Contractor</p>
                    <p className="font-medium text-gray-900">{selectedProject.contractor}</p>
                  </div>
                </div>

                {/* Progress Overview */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Progress Overview</h4>
                  <ProgressBar percentage={calculateProjectProgress(selectedProject.id) || selectedProject.progress || 0} />
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-600">Budget</p>
                      <p className="text-lg font-semibold text-gray-900">{formatCurrency(selectedProject.budget)}</p>
                      <p className="text-sm text-gray-600">Spent: {formatCurrency(selectedProject.spent)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Timeline</p>
                      <p className="text-sm text-gray-900">{formatDate(getProp(selectedProject, 'start_date', 'startDate'), 'date')}</p>
                      <p className="text-sm text-gray-600">to {formatDate(getProp(selectedProject, 'estimated_end_date', 'estimatedEndDate'), 'date')}</p>
                    </div>
                  </div>
                </div>

                {/* Tasks Section */}
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-semibold text-gray-900">
                      Tasks ({getProjectTasks(selectedProject.id).filter(t => t.status === 'completed').length}/{getProjectTasks(selectedProject.id).length} completed)
                    </h4>
                    <button
                      onClick={openAddTaskModal}
                      className="flex items-center gap-2 px-3 py-1.5 bg-primary-600 text-white text-sm font-medium rounded-lg hover:bg-primary-700 transition-colors"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      Add Task
                    </button>
                  </div>

                  <div className="space-y-3">
                    {getProjectTasks(selectedProject.id).length === 0 ? (
                      <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                        <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" />
                        </svg>
                        <p className="text-gray-500 mb-2">No tasks for this project</p>
                        <button
                          onClick={openAddTaskModal}
                          className="text-primary-600 font-medium hover:text-primary-700"
                        >
                          Create your first task
                        </button>
                      </div>
                    ) : (
                      getProjectTasks(selectedProject.id).map((task) => (
                        <div key={task.id} className="border border-gray-200 rounded-lg p-4 hover:border-gray-300 transition-colors">
                          <div className="flex items-start justify-between mb-2">
                            <div className="flex-1">
                              <h5 className="font-medium text-gray-900">{task.title}</h5>
                              <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                            </div>
                            <div className="flex items-center gap-2 ml-4">
                              <Badge variant={getTaskStatusColor(task.status)}>
                                {task.status}
                              </Badge>
                              {/* Edit Button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  openEditTaskModal(task);
                                }}
                                className="p-1.5 text-gray-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                                title="Edit task"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                </svg>
                              </button>
                              {/* Delete Button */}
                              <button
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setDeleteConfirmTask(task);
                                }}
                                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                title="Delete task"
                              >
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                              </button>
                            </div>
                          </div>

                          {/* Task Progress Bar */}
                          <div className="mt-3">
                            <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                              <span>Progress</span>
                              <span className="font-medium">{task.progress || 0}%</span>
                            </div>
                            <ProgressBar
                              percentage={task.progress || 0}
                              showLabel={false}
                              height="sm"
                              color={task.progress >= 100 ? 'success' : task.progress >= 50 ? 'primary' : 'warning'}
                            />
                          </div>

                          <div className="mt-3 flex items-center justify-between text-sm">
                            <span className="text-gray-600">Assigned to: {getProp(task, 'assigned_to', 'assignedTo')}</span>
                            <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'default'}>
                              {task.priority} priority
                            </Badge>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Task Form Modal */}
      <TaskFormModal
        isOpen={taskModalOpen}
        onClose={() => {
          setTaskModalOpen(false);
          setEditingTask(null);
        }}
        onSubmit={editingTask ? handleEditTask : handleAddTask}
        task={editingTask}
        projectId={selectedProject?.id}
      />

      {/* Delete Confirmation Modal */}
      {deleteConfirmTask && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Delete Task</h3>
                <p className="text-sm text-gray-600">This action cannot be undone.</p>
              </div>
            </div>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete "<strong>{deleteConfirmTask.title}</strong>"? This will also update the project progress.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmTask(null)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteTask(deleteConfirmTask)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Project Form Modal */}
      <ProjectFormModal
        isOpen={projectModalOpen}
        onClose={() => {
          setProjectModalOpen(false);
          setEditingProject(null);
        }}
        onSubmit={editingProject ? handleEditProject : handleAddProject}
        project={editingProject}
      />

      {/* Project Delete Confirmation Modal */}
      {deleteConfirmProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[70] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-md p-6">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-900">Delete Project</h3>
                <p className="text-sm text-gray-600">This action cannot be undone.</p>
              </div>
            </div>
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4">
              <p className="text-amber-800 text-sm">
                <strong>Warning:</strong> Deleting this project will also remove all associated tasks, material requests, and progress reports.
              </p>
            </div>
            <p className="text-gray-700 mb-6">
              Are you sure you want to delete "<strong>{deleteConfirmProject.name}</strong>"?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirmProject(null)}
                className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteProject(deleteConfirmProject)}
                disabled={actionLoading}
                className="flex-1 px-4 py-2.5 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {actionLoading ? 'Deleting...' : 'Delete Project'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
