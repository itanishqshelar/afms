import { useState, useEffect } from 'react';
import Modal from './ui/Modal';
import Button from './ui/Button';
import { 
  calculateDeadlineAdherence, 
  calculateQualityScore, 
  calculateContractorRating,
  getPaymentAdvice,
  getRatingColor
} from '../utils/helpers';
import { contractorRatingsApi, defectsApi, tasksApi } from '../services/api';
import { useAuth } from './context/AuthContext';

export default function ContractorRatingModal({ 
  isOpen, 
  onClose, 
  project, 
  contractor,
  onRatingSubmitted 
}) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [defects, setDefects] = useState([]);
  const [calculatedMetrics, setCalculatedMetrics] = useState({
    deadlineAdherence: 100,
    qualityScore: 10
  });

  const [formData, setFormData] = useState({
    quality_rating: 8,
    timeline_rating: 8,
    communication_rating: 8,
    budget_adherence_rating: 8,
    review_text: ''
  });

  useEffect(() => {
    if (isOpen && project) {
      loadProjectData();
    }
  }, [isOpen, project]);

  const loadProjectData = async () => {
    try {
      const [tasksData, defectsData] = await Promise.all([
        tasksApi.getByProject(project.id),
        defectsApi.getByProject(project.id)
      ]);

      setTasks(tasksData);
      setDefects(defectsData);

      // Calculate automated metrics
      const deadlineAdherence = calculateDeadlineAdherence(tasksData);
      const qualityScore = calculateQualityScore(defectsData);

      setCalculatedMetrics({
        deadlineAdherence,
        qualityScore
      });
    } catch (error) {
      console.error('Error loading project data:', error);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'review_text' ? value : parseFloat(value)
    }));
  };

  const calculateOverallRating = () => {
    return calculateContractorRating({
      deadlineAdherence: calculatedMetrics.deadlineAdherence,
      qualityScore: calculatedMetrics.qualityScore,
      qualityRating: formData.quality_rating,
      timelineRating: formData.timeline_rating,
      communicationRating: formData.communication_rating,
      budgetAdherenceRating: formData.budget_adherence_rating
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const overallRating = calculateOverallRating();
      const paymentAdvice = getPaymentAdvice(overallRating);

      const ratingData = {
        contractor_id: contractor?.id || project.contractor_id,
        project_id: project.id,
        rated_by: user.name || user.username,
        overall_rating: overallRating,
        quality_rating: formData.quality_rating,
        timeline_rating: formData.timeline_rating,
        communication_rating: formData.communication_rating,
        budget_adherence_rating: formData.budget_adherence_rating,
        deadline_adherence_percent: calculatedMetrics.deadlineAdherence,
        defects_count: defects.length,
        payment_advice: paymentAdvice.type,
        review_text: formData.review_text,
        rating_date: new Date().toISOString()
      };

      await contractorRatingsApi.create(ratingData);

      if (onRatingSubmitted) {
        onRatingSubmitted(ratingData);
      }

      onClose();
    } catch (error) {
      console.error('Error submitting rating:', error);
      alert('Failed to submit rating. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const overallRating = calculateOverallRating();
  const paymentAdvice = getPaymentAdvice(overallRating);

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Rate Contractor Performance">
      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Project Info */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="font-semibold text-gray-900 mb-2">Project: {project?.name}</h3>
          <p className="text-sm text-gray-600">
            Contractor: {contractor?.company_name || project?.contractor}
          </p>
        </div>

        {/* Calculated Metrics */}
        <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-3">Automated Metrics</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-blue-700 mb-1">Deadline Adherence</p>
              <p className="text-2xl font-bold text-blue-900">
                {calculatedMetrics.deadlineAdherence}%
              </p>
              <p className="text-xs text-blue-600 mt-1">
                Based on {tasks.filter(t => t.status === 'completed').length} completed tasks
              </p>
            </div>
            <div>
              <p className="text-sm text-blue-700 mb-1">Quality Score</p>
              <p className="text-2xl font-bold text-blue-900">
                {calculatedMetrics.qualityScore}/10
              </p>
              <p className="text-xs text-blue-600 mt-1">
                {defects.length} defects reported
              </p>
            </div>
          </div>
        </div>

        {/* Manual Ratings */}
        <div className="space-y-4">
          <h4 className="font-semibold text-gray-900">Manual Ratings (1-10 Scale)</h4>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Quality of Work: {formData.quality_rating}/10
            </label>
            <input
              type="range"
              name="quality_rating"
              min="0"
              max="10"
              step="0.5"
              value={formData.quality_rating}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Average</span>
              <span>Excellent</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Timeline Adherence: {formData.timeline_rating}/10
            </label>
            <input
              type="range"
              name="timeline_rating"
              min="0"
              max="10"
              step="0.5"
              value={formData.timeline_rating}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Average</span>
              <span>Excellent</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Communication: {formData.communication_rating}/10
            </label>
            <input
              type="range"
              name="communication_rating"
              min="0"
              max="10"
              step="0.5"
              value={formData.communication_rating}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Average</span>
              <span>Excellent</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Budget Adherence: {formData.budget_adherence_rating}/10
            </label>
            <input
              type="range"
              name="budget_adherence_rating"
              min="0"
              max="10"
              step="0.5"
              value={formData.budget_adherence_rating}
              onChange={handleChange}
              className="w-full"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Poor</span>
              <span>Average</span>
              <span>Excellent</span>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Review Comments (Optional)
            </label>
            <textarea
              name="review_text"
              value={formData.review_text}
              onChange={handleChange}
              rows="3"
              placeholder="Share your feedback about the contractor's performance..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {/* Overall Rating Preview */}
        <div className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200 p-4 rounded-lg">
          <h4 className="font-semibold text-purple-900 mb-3">Overall Rating</h4>
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-4xl font-bold text-purple-900">
                {overallRating}/10
              </p>
              <p className="text-sm text-purple-700 mt-1">Calculated Rating</p>
            </div>
            <div className={`px-4 py-2 rounded-lg ${getRatingColor(overallRating)}`}>
              <p className="font-semibold">
                {overallRating >= 9 ? 'Excellent' : 
                 overallRating >= 7 ? 'Good' : 
                 overallRating >= 5 ? 'Average' : 'Poor'}
              </p>
            </div>
          </div>
          
          {/* Payment Advice */}
          <div className={`p-3 rounded-lg ${paymentAdvice.color} border border-opacity-30`}>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xl">{paymentAdvice.icon}</span>
              <p className="font-semibold">{paymentAdvice.label}</p>
            </div>
            <p className="text-sm">{paymentAdvice.message}</p>
          </div>
        </div>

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
            {loading ? 'Submitting...' : 'Submit Rating'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
