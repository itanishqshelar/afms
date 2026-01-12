// Mock API functions - Replace with actual API calls in production

const API_DELAY = 500; // Simulate network delay

// Mock authentication
export const mockAuth = {
  login: async (username, password, role) => {
    await delay(API_DELAY);
    
    // Mock validation
    if (username && password) {
      return {
        success: true,
        user: {
          id: generateMockId(),
          username,
          role,
          name: `${role} User`,
          email: `${username}@construction.com`,
          avatar: null
        },
        token: `mock-token-${Date.now()}`
      };
    }
    
    return { success: false, message: 'Invalid credentials' };
  },

  logout: async () => {
    await delay(API_DELAY);
    return { success: true };
  },

  verifyToken: async (token) => {
    await delay(API_DELAY);
    return { success: !!token };
  }
};

// Mock attendance API
export const mockAttendanceAPI = {
  checkIn: async (data) => {
    await delay(API_DELAY);
    return {
      success: true,
      id: generateMockId(),
      ...data,
      timestamp: new Date().toISOString()
    };
  },

  checkOut: async (data) => {
    await delay(API_DELAY);
    return {
      success: true,
      ...data,
      timestamp: new Date().toISOString()
    };
  },

  getHistory: async (userId, startDate, endDate) => {
    await delay(API_DELAY);
    // Return mock attendance history
    return {
      success: true,
      data: [] // Will be populated from IndexedDB
    };
  }
};

// Mock DPR API
export const mockDPRAPI = {
  submit: async (data) => {
    await delay(API_DELAY);
    return {
      success: true,
      id: generateMockId(),
      ...data,
      timestamp: new Date().toISOString()
    };
  },

  getAll: async (filters) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: []
    };
  },

  getById: async (id) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: null
    };
  }
};

// Mock Material Request API
export const mockMaterialAPI = {
  createRequest: async (data) => {
    await delay(API_DELAY);
    return {
      success: true,
      id: generateMockId(),
      ...data,
      status: 'pending',
      timestamp: new Date().toISOString()
    };
  },

  updateStatus: async (id, status, remarks) => {
    await delay(API_DELAY);
    return {
      success: true,
      id,
      status,
      remarks,
      updatedAt: new Date().toISOString()
    };
  },

  getAll: async (filters) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: []
    };
  }
};

// Mock Project API
export const mockProjectAPI = {
  getAll: async () => {
    await delay(API_DELAY);
    return {
      success: true,
      data: []
    };
  },

  getById: async (id) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: null
    };
  },

  getTasks: async (projectId) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: []
    };
  },

  updateTaskStatus: async (taskId, status) => {
    await delay(API_DELAY);
    return {
      success: true,
      taskId,
      status
    };
  }
};

// Mock Invoice API
export const mockInvoiceAPI = {
  getAll: async (filters) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: []
    };
  },

  getById: async (id) => {
    await delay(API_DELAY);
    return {
      success: true,
      data: null
    };
  },

  generatePDF: async (id) => {
    await delay(API_DELAY);
    return {
      success: true,
      url: 'mock-pdf-url',
      message: 'PDF generated successfully'
    };
  }
};

// Helper functions
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

const generateMockId = () => {
  return `mock-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
};

export default {
  auth: mockAuth,
  attendance: mockAttendanceAPI,
  dpr: mockDPRAPI,
  material: mockMaterialAPI,
  project: mockProjectAPI,
  invoice: mockInvoiceAPI
};
