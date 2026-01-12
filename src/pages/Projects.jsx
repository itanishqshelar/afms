import React, { useState } from 'react';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import ProgressBar from '../components/ui/ProgressBar';
import { FolderIcon, CheckIcon, AlertIcon } from '../components/ui/Icons';
import { formatCurrency, formatDate } from '../utils/helpers';
import { mockProjects, mockTasks } from '../data/mockData';

const Projects = () => {
  const [selectedProject, setSelectedProject] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');

  const filteredProjects = filterStatus === 'all'
    ? mockProjects
    : mockProjects.filter(p => p.status === filterStatus);

  const getProjectTasks = (projectId) => {
    return mockTasks.filter(t => t.projectId === projectId);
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Projects</h1>
        <p className="text-gray-600 mt-1">Manage and track project progress</p>
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'active', 'completed'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${
                filterStatus === status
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
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredProjects.map((project) => {
          const tasks = getProjectTasks(project.id);
          const completedTasks = tasks.filter(t => t.status === 'completed').length;
          const budgetUsedPercent = (project.spent / project.budget) * 100;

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
                  percentage={project.progress} 
                  color={project.progress >= 75 ? 'success' : project.progress >= 40 ? 'primary' : 'warning'}
                />
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p className="text-xs text-gray-600">Budget</p>
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(project.budget)}</p>
                  <p className="text-xs text-gray-500">Spent: {formatCurrency(project.spent)}</p>
                </div>
                <div>
                  <p className="text-xs text-gray-600">Tasks</p>
                  <p className="text-sm font-semibold text-gray-900">{completedTasks} / {tasks.length}</p>
                  <p className="text-xs text-gray-500">Completed</p>
                </div>
              </div>

              {/* Timeline */}
              <div className="pt-4 border-t border-gray-200">
                <div className="flex items-center justify-between text-xs text-gray-600">
                  <span>Start: {formatDate(project.startDate, 'short')}</span>
                  <span>End: {formatDate(project.estimatedEndDate, 'short')}</span>
                </div>
              </div>

              {/* Site Engineer */}
              <div className="mt-3 flex items-center gap-2 text-sm">
                <div className="w-6 h-6 bg-primary-100 rounded-full flex items-center justify-center">
                  <svg className="w-4 h-4 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                </div>
                <span className="text-gray-700">{project.siteEngineer}</span>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Project Details Modal */}
      {selectedProject && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 overflow-y-auto">
          <div className="flex min-h-full items-center justify-center p-4">
            <div className="relative bg-white rounded-lg shadow-xl w-full max-w-4xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-gray-200 px-6 py-4">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">{selectedProject.name}</h3>
                  <p className="text-sm text-gray-600 mt-1">{selectedProject.code}</p>
                </div>
                <button
                  onClick={() => setSelectedProject(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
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
                    <p className="font-medium text-gray-900">{selectedProject.siteEngineer}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Contractor</p>
                    <p className="font-medium text-gray-900">{selectedProject.contractor}</p>
                  </div>
                </div>

                {/* Progress Overview */}
                <div className="bg-gray-50 rounded-lg p-4 mb-6">
                  <h4 className="font-semibold text-gray-900 mb-3">Progress Overview</h4>
                  <ProgressBar percentage={selectedProject.progress} />
                  <div className="grid grid-cols-2 gap-4 mt-4">
                    <div>
                      <p className="text-sm text-gray-600">Budget</p>
                      <p className="text-lg font-semibold text-gray-900">{formatCurrency(selectedProject.budget)}</p>
                      <p className="text-sm text-gray-600">Spent: {formatCurrency(selectedProject.spent)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Timeline</p>
                      <p className="text-sm text-gray-900">{formatDate(selectedProject.startDate, 'date')}</p>
                      <p className="text-sm text-gray-600">to {formatDate(selectedProject.estimatedEndDate, 'date')}</p>
                    </div>
                  </div>
                </div>

                {/* Tasks */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Tasks</h4>
                  <div className="space-y-3">
                    {getProjectTasks(selectedProject.id).map((task) => (
                      <div key={task.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <h5 className="font-medium text-gray-900">{task.title}</h5>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                          </div>
                          <Badge variant={getTaskStatusColor(task.status)}>
                            {task.status}
                          </Badge>
                        </div>
                        
                        {task.progress > 0 && (
                          <div className="mt-3">
                            <ProgressBar percentage={task.progress} showLabel={false} height="sm" />
                          </div>
                        )}
                        
                        <div className="mt-3 flex items-center justify-between text-sm">
                          <span className="text-gray-600">Assigned to: {task.assignedTo}</span>
                          <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'default'}>
                            {task.priority} priority
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Projects;
