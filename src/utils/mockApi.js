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

// Mock Tools API - QR-based tool checkout system
import { mockTools, mockToolBorrowings } from '../data/mockData';

// In-memory state for tools (for hackathon demo)
let toolsState = [...mockTools];
let borrowingsState = [...mockToolBorrowings];

export const mockToolsAPI = {
  // Get all tools
  getAll: async () => {
    await delay(API_DELAY);
    return {
      success: true,
      data: toolsState
    };
  },

  // Get tool by QR code
  getByQRCode: async (qrCode) => {
    await delay(API_DELAY);
    const tool = toolsState.find(t => t.qrCode === qrCode);
    if (!tool) {
      return { success: false, message: 'Tool not found', data: null };
    }
    return { success: true, data: tool };
  },

  // Get tool by ID
  getById: async (toolId) => {
    await delay(API_DELAY);
    const tool = toolsState.find(t => t.id === toolId);
    return { success: true, data: tool || null };
  },

  // Borrow a tool
  borrowTool: async (toolId, workerId, workerName, notes, borrowedBy) => {
    await delay(API_DELAY);
    
    const tool = toolsState.find(t => t.id === toolId);
    if (!tool) {
      return { success: false, message: 'Tool not found' };
    }
    if (tool.status === 'borrowed') {
      return { success: false, message: 'Tool is already borrowed' };
    }
    if (tool.status === 'maintenance') {
      return { success: false, message: 'Tool is under maintenance' };
    }

    // Update tool status
    tool.status = 'borrowed';
    
    // Create borrowing record
    const borrowing = {
      id: `borrow-${Date.now()}`,
      toolId: tool.id,
      toolName: tool.name,
      toolQrCode: tool.qrCode,
      workerId,
      workerName,
      borrowedAt: new Date().toISOString(),
      returnedAt: null,
      conditionOnBorrow: tool.condition,
      conditionOnReturn: null,
      notes: notes || '',
      borrowedBy
    };
    
    borrowingsState.unshift(borrowing);
    
    return { 
      success: true, 
      message: `${tool.name} borrowed successfully`,
      data: borrowing 
    };
  },

  // Return a tool
  returnTool: async (toolId, conditionOnReturn, notes) => {
    await delay(API_DELAY);
    
    const tool = toolsState.find(t => t.id === toolId);
    if (!tool) {
      return { success: false, message: 'Tool not found' };
    }

    // Find active borrowing
    const borrowing = borrowingsState.find(b => b.toolId === toolId && !b.returnedAt);
    if (!borrowing) {
      return { success: false, message: 'No active borrowing found for this tool' };
    }

    // Update tool status and condition
    tool.status = 'available';
    tool.condition = conditionOnReturn;
    
    // Update borrowing record
    borrowing.returnedAt = new Date().toISOString();
    borrowing.conditionOnReturn = conditionOnReturn;
    if (notes) {
      borrowing.notes = borrowing.notes ? `${borrowing.notes} | Return: ${notes}` : notes;
    }
    
    return { 
      success: true, 
      message: `${tool.name} returned successfully`,
      data: borrowing 
    };
  },

  // Get active borrowings (tools currently out)
  getActiveBorrowings: async (projectId) => {
    await delay(API_DELAY);
    const active = borrowingsState.filter(b => !b.returnedAt);
    return { success: true, data: active };
  },

  // Get borrowing history for a worker
  getWorkerBorrowings: async (workerId) => {
    await delay(API_DELAY);
    const workerBorrowings = borrowingsState.filter(b => b.workerId === workerId);
    return { success: true, data: workerBorrowings };
  },

  // Get all borrowing records
  getAllBorrowings: async () => {
    await delay(API_DELAY);
    return { success: true, data: borrowingsState };
  },

  // Get current borrowing for a tool (if any)
  getCurrentBorrowing: async (toolId) => {
    await delay(API_DELAY);
    const borrowing = borrowingsState.find(b => b.toolId === toolId && !b.returnedAt);
    return { success: true, data: borrowing || null };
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
  invoice: mockInvoiceAPI,
  tools: mockToolsAPI
};
