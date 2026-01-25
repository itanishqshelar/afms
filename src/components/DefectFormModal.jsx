import { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { getDefectSeverityColor } from '../utils/helpers';
import { defectsApi } from '../services/api';
import { useAuth } from './context/AuthContext';

export default function DefectFormModal({ 
  isOpen, 
  onClose, 
  project,
  contractor,
  tasks = [],
  defect = null,
  onDefectSubmitted 
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    defect_type: 'quality',
    severity: 'medium',
    title: '',
    description: '',
    task_id: '',
    status: 'open'
  });

  // Reset or populate form when modal opens or defect changes
  useEffect(() => {
    if (isOpen) {
      if (defect) {
        setFormData({
          defect_type: defect.defect_type || 'quality',
          severity: defect.severity || 'medium',
          title: defect.title || '',
          description: defect.description || '',
          task_id: defect.task_id || '',
          status: defect.status || 'open'
        });
      } else {
        setFormData({
          defect_type: 'quality',
          severity: 'medium',
          title: '',
          description: '',
          task_id: '',
          status: 'open'
        });
      }
    }
  }, [isOpen, defect]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim() || !formData.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    setLoading(true);

    try {
      const defectData = {
        project_id: project.id,
        contractor_id: contractor?.id || project.contractor_id,
        defect_type: formData.defect_type,
        severity: formData.severity,
        title: formData.title.trim(),
        description: formData.description.trim(),
        task_id: formData.task_id || null,
        status: formData.status,
        reported_by: user.name || user.username,
        reported_date: new Date().toISOString().split('T')[0]
      };

      if (defect) {
        // Update existing defect
        await defectsApi.update(defect.id, defectData);
      } else {
        // Create new defect
        await defectsApi.create(defectData);
      }

      if (onDefectSubmitted) {
        onDefectSubmitted();
      }

      onClose();
    } catch (error) {
      console.error('Error submitting defect:', error);
      const errorMessage = error?.message || 'Failed to submit defect. Please try again.';
      alert(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal 
      isOpen={isOpen} 
      onClose={onClose} 
      title={defect ? 'Edit Defect/Issue' : 'Report Defect/Issue'}
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Project Info */}
        <div className="bg-gray-50 p-3 rounded-lg">
          <p className="text-sm text-gray-600">
            <span className="font-medium">Project:</span> {project?.name}
          </p>
          <p className="text-sm text-gray-600">
            <span className="font-medium">Contractor:</span> {contractor?.company_name || project?.contractor}
          </p>
        </div>

        {/* Defect Type */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Defect Type <span className="text-red-500">*</span>
          </label>
          <select
            name="defect_type"
            value={formData.defect_type}
            onChange={handleChange}
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="quality">Quality Issue</option>
            <option value="safety">Safety Concern</option>
            <option value="delay">Delay</option>
            <option value="material">Material Issue</option>
            <option value="workmanship">Workmanship</option>
            <option value="other">Other</option>
          </select>
        </div>

        {/* Severity */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Severity <span className="text-red-500">*</span>
          </label>
          <div className="grid grid-cols-4 gap-2">
            {['low', 'medium', 'high', 'critical'].map((severity) => (
              <button
                key={severity}
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, severity }))}
                className={`px-3 py-2 rounded-lg border-2 font-medium capitalize transition-all ${
                  formData.severity === severity
                    ? getDefectSeverityColor(severity)
                    : 'border-gray-200 text-gray-600 hover:border-gray-300'
                }`}
              >
                {severity}
              </button>
            ))}
          </div>
        </div>

        {/* Title */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Issue Title <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            name="title"
            value={formData.title}
            onChange={handleChange}
            placeholder="Brief description of the issue"
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Description */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Detailed Description <span className="text-red-500">*</span>
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            rows="4"
            placeholder="Provide detailed information about the defect, including location, impact, and any other relevant details..."
            required
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        {/* Related Task (Optional) */}
        {tasks.length > 0 && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Related Task (Optional)
            </label>
            <select
              name="task_id"
              value={formData.task_id}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">None</option>
              {tasks.map((task) => (
                <option key={task.id} value={task.id}>
                  {task.title}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Status (for editing) */}
        {defect && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="open">Open</option>
              <option value="in-progress">In Progress</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>
        )}

        {/* Severity Impact Warning */}
        {(formData.severity === 'high' || formData.severity === 'critical') && (
          <div className={`p-3 rounded-lg ${getDefectSeverityColor(formData.severity)}`}>
            <p className="text-sm font-medium">
              ⚠️ {formData.severity === 'critical' ? 'Critical' : 'High'} severity defects impact contractor rating significantly.
            </p>
            <p className="text-xs mt-1">
              {formData.severity === 'critical' 
                ? 'Rating will be reduced by 2.0 points'
                : 'Rating will be reduced by 1.0 point'}
            </p>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-3 pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={loading}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="flex-1"
          >
            {loading ? 'Submitting...' : (defect ? 'Update Issue' : 'Report Issue')}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
