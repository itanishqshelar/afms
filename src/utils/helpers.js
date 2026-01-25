// Date formatting utilities

export const formatDate = (date, format = 'full') => {
  const d = new Date(date);
  
  const options = {
    full: { 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    },
    date: { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric'
    },
    time: {
      hour: '2-digit',
      minute: '2-digit'
    },
    short: {
      month: 'short',
      day: 'numeric'
    }
  };

  return d.toLocaleDateString('en-US', options[format] || options.full);
};

export const formatTime = (date) => {
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const getRelativeTime = (date) => {
  const now = new Date();
  const then = new Date(date);
  const diff = now - then;
  
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `${days}d ago`;
  if (hours > 0) return `${hours}h ago`;
  if (minutes > 0) return `${minutes}m ago`;
  return 'Just now';
};

export const isToday = (date) => {
  const today = new Date();
  const d = new Date(date);
  return d.getDate() === today.getDate() &&
         d.getMonth() === today.getMonth() &&
         d.getFullYear() === today.getFullYear();
};

export const getTodayDateString = () => {
  return new Date().toISOString().split('T')[0];
};

// Generate unique ID
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

// Validate email
export const isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

// Format currency
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Format number with commas
export const formatNumber = (num) => {
  return new Intl.NumberFormat('en-IN').format(num);
};

// Truncate text
export const truncateText = (text, maxLength = 50) => {
  if (text.length <= maxLength) return text;
  return text.substr(0, maxLength) + '...';
};

// Get status color
export const getStatusColor = (status) => {
  const colors = {
    pending: 'bg-yellow-100 text-yellow-800',
    approved: 'bg-green-100 text-green-800',
    rejected: 'bg-red-100 text-red-800',
    completed: 'bg-blue-100 text-blue-800',
    'in-progress': 'bg-purple-100 text-purple-800',
    active: 'bg-green-100 text-green-800',
    inactive: 'bg-gray-100 text-gray-800',
  };
  return colors[status.toLowerCase()] || 'bg-gray-100 text-gray-800';
};

// Calculate percentage
export const calculatePercentage = (value, total) => {
  if (total === 0) return 0;
  return Math.round((value / total) * 100);
};

// ============================================
// CONTRACTOR RATING UTILITIES
// ============================================

/**
 * Calculate deadline adherence percentage from tasks
 * @param {Array} tasks - Array of project tasks
 * @returns {Number} Percentage of tasks completed on or before deadline
 */
export const calculateDeadlineAdherence = (tasks) => {
  if (!tasks || tasks.length === 0) return 100;
  
  const completedTasks = tasks.filter(task => task.status === 'completed');
  if (completedTasks.length === 0) return 100;
  
  const onTimeTasks = completedTasks.filter(task => {
    if (!task.end_date || !task.actual_end_date) return true;
    const deadline = new Date(task.end_date);
    const actualEnd = new Date(task.actual_end_date);
    return actualEnd <= deadline;
  });
  
  return Math.round((onTimeTasks.length / completedTasks.length) * 100);
};

/**
 * Calculate quality score based on defects
 * @param {Array} defects - Array of defects/issues
 * @returns {Number} Quality score from 0-10
 */
export const calculateQualityScore = (defects) => {
  if (!defects || defects.length === 0) return 10;
  
  let score = 10;
  
  defects.forEach(defect => {
    switch (defect.severity) {
      case 'critical':
        score -= 2;
        break;
      case 'high':
        score -= 1;
        break;
      case 'medium':
        score -= 0.5;
        break;
      case 'low':
        score -= 0.2;
        break;
      default:
        score -= 0.3;
    }
  });
  
  return Math.max(0, Math.round(score * 10) / 10);
};

/**
 * Calculate overall contractor rating (1-10 scale)
 * @param {Object} params - Rating parameters
 * @param {Number} params.deadlineAdherence - Deadline adherence percentage (0-100)
 * @param {Number} params.qualityScore - Quality score (0-10)
 * @param {Number} params.qualityRating - Manual quality rating (0-10)
 * @param {Number} params.timelineRating - Manual timeline rating (0-10)
 * @param {Number} params.communicationRating - Manual communication rating (0-10)
 * @param {Number} params.budgetAdherenceRating - Manual budget rating (0-10)
 * @returns {Number} Overall rating (0-10)
 */
export const calculateContractorRating = ({
  deadlineAdherence = 100,
  qualityScore = 10,
  qualityRating = 0,
  timelineRating = 0,
  communicationRating = 0,
  budgetAdherenceRating = 0
}) => {
  // Convert deadline adherence (0-100) to 0-10 scale
  const deadlineScore = (deadlineAdherence / 100) * 10;
  
  // Weight the scores
  // 30% automated deadline score
  // 25% automated quality score
  // 45% manual ratings (quality 15%, timeline 15%, communication 10%, budget 5%)
  const overallRating = (
    (deadlineScore * 0.30) +
    (qualityScore * 0.25) +
    (qualityRating * 0.15) +
    (timelineRating * 0.15) +
    (communicationRating * 0.10) +
    (budgetAdherenceRating * 0.05)
  );
  
  return Math.max(0, Math.min(10, Math.round(overallRating * 10) / 10));
};

/**
 * Get payment advice based on contractor rating
 * @param {Number} rating - Overall contractor rating (0-10)
 * @returns {Object} Payment advice with type and message
 */
export const getPaymentAdvice = (rating) => {
  if (rating >= 9) {
    return {
      type: 'full-payment',
      label: 'Full Payment',
      message: 'Approve full payment. Excellent performance.',
      color: 'bg-green-100 text-green-800',
      icon: '✓'
    };
  } else if (rating >= 7) {
    return {
      type: 'hold-5',
      label: 'Hold 5%',
      message: 'Hold 5% payment for minor corrections.',
      color: 'bg-blue-100 text-blue-800',
      icon: '⚠'
    };
  } else if (rating >= 5) {
    return {
      type: 'hold-15',
      label: 'Hold 15%',
      message: 'Hold 15% payment pending issue resolution.',
      color: 'bg-orange-100 text-orange-800',
      icon: '⚠'
    };
  } else {
    return {
      type: 'review-required',
      label: 'Review Required',
      message: 'Payment requires management review and approval.',
      color: 'bg-red-100 text-red-800',
      icon: '✕'
    };
  }
};

/**
 * Get rating color class for badges
 * @param {Number} rating - Rating (0-10)
 * @returns {String} Tailwind CSS class
 */
export const getRatingColor = (rating) => {
  if (rating >= 9) return 'bg-green-100 text-green-800';
  if (rating >= 7) return 'bg-blue-100 text-blue-800';
  if (rating >= 5) return 'bg-orange-100 text-orange-800';
  return 'bg-red-100 text-red-800';
};

/**
 * Get defect severity color
 * @param {String} severity - Defect severity
 * @returns {String} Tailwind CSS class
 */
export const getDefectSeverityColor = (severity) => {
  const colors = {
    critical: 'bg-red-100 text-red-800 border-red-200',
    high: 'bg-orange-100 text-orange-800 border-orange-200',
    medium: 'bg-yellow-100 text-yellow-800 border-yellow-200',
    low: 'bg-blue-100 text-blue-800 border-blue-200'
  };
  return colors[severity] || 'bg-gray-100 text-gray-800 border-gray-200';
};
