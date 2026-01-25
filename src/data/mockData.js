// Mock data for the application

export const mockProjects = [
  {
    id: 'proj-1',
    name: 'Residential Complex - Tower A',
    code: 'RC-A-2024',
    location: 'Mumbai, Maharashtra',
    location_lat: 19.0760,
    location_lng: 72.8777,
    latitude: 19.0760,
    longitude: 72.8777,
    geofence_radius: 100, // 100 meters
    status: 'active',
    progress: 65,
    startDate: '2024-01-15',
    estimatedEndDate: '2025-06-30',
    budget: 15000000,
    spent: 9750000,
    client: 'ABC Developers Pvt Ltd',
    siteEngineer: 'Rajesh Kumar',
    contractor: 'XYZ Constructions'
  },
  {
    id: 'proj-2',
    name: 'Commercial Mall Construction',
    code: 'CM-2024',
    location: 'Pune, Maharashtra',
    location_lat: 18.5204,
    location_lng: 73.8567,
    latitude: 18.5204,
    longitude: 73.8567,
    geofence_radius: 150, // 150 meters
    status: 'active',
    progress: 45,
    startDate: '2024-03-01',
    estimatedEndDate: '2025-12-31',
    budget: 25000000,
    spent: 11250000,
    client: 'Metro Properties',
    siteEngineer: 'Priya Sharma',
    contractor: 'Modern Builders'
  },
  {
    id: 'proj-3',
    name: 'Highway Bridge Project',
    code: 'HB-2024',
    location: 'Nashik, Maharashtra',
    location_lat: 19.9975,
    location_lng: 73.7898,
    latitude: 19.9975,
    longitude: 73.7898,
    geofence_radius: 200, // 200 meters
    status: 'active',
    progress: 30,
    startDate: '2024-04-10',
    estimatedEndDate: '2026-03-31',
    budget: 50000000,
    spent: 15000000,
    client: 'State Highway Authority',
    siteEngineer: 'Amit Patel',
    contractor: 'Infrastructure Corp'
  },
  {
    id: 'proj-4',
    name: 'School Building Renovation',
    code: 'SB-2024',
    location: 'Nagpur, Maharashtra',
    location_lat: 21.1458,
    location_lng: 79.0882,
    latitude: 21.1458,
    longitude: 79.0882,
    geofence_radius: 100, // 100 meters
    status: 'completed',
    progress: 100,
    startDate: '2023-09-01',
    estimatedEndDate: '2024-08-31',
    budget: 5000000,
    spent: 4850000,
    client: 'Municipal Corporation',
    siteEngineer: 'Sneha Desai',
    contractor: 'Local Builders'
  }
];

export const mockTasks = [
  {
    id: 'task-1',
    projectId: 'proj-1',
    title: 'Foundation Work',
    description: 'Complete foundation and basement work',
    status: 'completed',
    priority: 'high',
    assignedTo: 'Rajesh Kumar',
    startDate: '2024-01-15',
    endDate: '2024-03-30',
    progress: 100
  },
  {
    id: 'task-2',
    projectId: 'proj-1',
    title: 'Structural Work - Floor 1-5',
    description: 'RCC column and beam work for floors 1-5',
    status: 'in-progress',
    priority: 'high',
    assignedTo: 'Rajesh Kumar',
    startDate: '2024-04-01',
    endDate: '2024-08-31',
    progress: 75
  },
  {
    id: 'task-3',
    projectId: 'proj-1',
    title: 'Electrical Wiring',
    description: 'Internal electrical wiring and conduit work',
    status: 'pending',
    priority: 'medium',
    assignedTo: 'Electrical Contractor',
    startDate: '2024-09-01',
    endDate: '2024-11-30',
    progress: 0
  },
  {
    id: 'task-4',
    projectId: 'proj-2',
    title: 'Site Preparation',
    description: 'Land leveling and excavation',
    status: 'completed',
    priority: 'high',
    assignedTo: 'Priya Sharma',
    startDate: '2024-03-01',
    endDate: '2024-04-15',
    progress: 100
  },
  {
    id: 'task-5',
    projectId: 'proj-2',
    title: 'Foundation & Basement',
    description: 'Two-level basement construction',
    status: 'in-progress',
    priority: 'high',
    assignedTo: 'Priya Sharma',
    startDate: '2024-04-16',
    endDate: '2024-09-30',
    progress: 60
  }
];

export const mockAttendance = [
  {
    id: 'att-1',
    userId: 'user-1',
    userName: 'Rajesh Kumar',
    role: 'Site Engineer',
    projectId: 'proj-1',
    checkIn: '2024-12-18T08:30:00',
    checkOut: '2024-12-18T18:00:00',
    location: { lat: 19.0760, lon: 72.8777 },
    workHours: 9.5,
    status: 'present'
  },
  {
    id: 'att-2',
    userId: 'user-2',
    userName: 'Priya Sharma',
    role: 'Site Engineer',
    projectId: 'proj-2',
    checkIn: '2024-12-18T08:15:00',
    checkOut: null,
    location: { lat: 18.5204, lon: 73.8567 },
    workHours: 0,
    status: 'checked-in'
  },
  {
    id: 'att-3',
    userId: 'user-3',
    userName: 'Amit Patel',
    role: 'Site Engineer',
    projectId: 'proj-3',
    checkIn: '2024-12-18T09:00:00',
    checkOut: null,
    location: { lat: 19.9975, lon: 73.7898 },
    workHours: 0,
    status: 'checked-in'
  }
];

export const mockDPRs = [
  {
    id: 'dpr-1',
    projectId: 'proj-1',
    projectName: 'Residential Complex - Tower A',
    date: '2024-12-18',
    submittedBy: 'Rajesh Kumar',
    workDescription: 'Completed RCC work for 3rd floor beams and columns',
    quantity: '150 cubic meters',
    laborCount: 25,
    materials: ['Cement - 50 bags', 'Steel - 2 tons', 'Aggregates - 10 tons'],
    photos: ['photo1.jpg', 'photo2.jpg'],
    weather: 'Sunny',
    location: { lat: 19.0760, lon: 72.8777 },
    remarks: 'Work progressing as per schedule',
    status: 'submitted'
  },
  {
    id: 'dpr-2',
    projectId: 'proj-2',
    projectName: 'Commercial Mall Construction',
    date: '2024-12-18',
    submittedBy: 'Priya Sharma',
    workDescription: 'Basement waterproofing work completed',
    quantity: '500 sq meters',
    laborCount: 15,
    materials: ['Waterproofing chemical - 200 liters', 'Cement slurry'],
    photos: ['photo3.jpg'],
    weather: 'Partly Cloudy',
    location: { lat: 18.5204, lon: 73.8567 },
    remarks: 'Quality check passed',
    status: 'approved'
  }
];

export const mockMaterialRequests = [
  {
    id: 'mat-1',
    projectId: 'proj-1',
    projectName: 'Residential Complex - Tower A',
    requestedBy: 'Rajesh Kumar',
    requestDate: '2024-12-18',
    items: [
      { name: 'Portland Cement', quantity: 100, unit: 'bags', urgency: 'high' },
      { name: 'TMT Steel Bars 12mm', quantity: 5, unit: 'tons', urgency: 'high' },
      { name: 'River Sand', quantity: 20, unit: 'cubic meters', urgency: 'medium' }
    ],
    estimatedCost: 250000,
    requiredBy: '2024-12-20',
    status: 'pending',
    remarks: 'Required for 4th floor construction',
    approvedBy: null,
    approvalDate: null
  },
  {
    id: 'mat-2',
    projectId: 'proj-2',
    projectName: 'Commercial Mall Construction',
    requestedBy: 'Priya Sharma',
    requestDate: '2024-12-17',
    items: [
      { name: 'Waterproofing Membrane', quantity: 200, unit: 'sq meters', urgency: 'high' },
      { name: 'Plywood 18mm', quantity: 50, unit: 'sheets', urgency: 'medium' }
    ],
    estimatedCost: 180000,
    requiredBy: '2024-12-19',
    status: 'approved',
    remarks: 'Basement work in progress',
    approvedBy: 'Manager Name',
    approvalDate: '2024-12-17'
  },
  {
    id: 'mat-3',
    projectId: 'proj-1',
    projectName: 'Residential Complex - Tower A',
    requestedBy: 'Rajesh Kumar',
    requestDate: '2024-12-16',
    items: [
      { name: 'Bricks', quantity: 10000, unit: 'pieces', urgency: 'low' },
      { name: 'White Cement', quantity: 20, unit: 'bags', urgency: 'low' }
    ],
    estimatedCost: 85000,
    requiredBy: '2024-12-25',
    status: 'rejected',
    remarks: 'Over budget for this month',
    approvedBy: 'Manager Name',
    approvalDate: '2024-12-17'
  }
];

export const mockInvoices = [
  {
    id: 'inv-1',
    invoiceNumber: 'INV-2024-001',
    projectId: 'proj-1',
    projectName: 'Residential Complex - Tower A',
    clientName: 'ABC Developers Pvt Ltd',
    issueDate: '2024-11-30',
    dueDate: '2024-12-15',
    items: [
      { description: 'Foundation Work', quantity: 1, unit: 'LS', rate: 2000000, amount: 2000000 },
      { description: 'Structural Work - Floor 1-3', quantity: 1, unit: 'LS', rate: 3500000, amount: 3500000 }
    ],
    subtotal: 5500000,
    gst: 990000,
    total: 6490000,
    status: 'paid',
    paidDate: '2024-12-10'
  },
  {
    id: 'inv-2',
    invoiceNumber: 'INV-2024-002',
    projectId: 'proj-2',
    projectName: 'Commercial Mall Construction',
    clientName: 'Metro Properties',
    issueDate: '2024-12-01',
    dueDate: '2024-12-20',
    items: [
      { description: 'Site Preparation', quantity: 1, unit: 'LS', rate: 1500000, amount: 1500000 },
      { description: 'Basement Excavation', quantity: 1, unit: 'LS', rate: 2000000, amount: 2000000 }
    ],
    subtotal: 3500000,
    gst: 630000,
    total: 4130000,
    status: 'pending',
    paidDate: null
  }
];

export const mockUsers = [
  {
    id: 'user-1',
    username: 'rajesh.kumar',
    name: 'Rajesh Kumar',
    role: 'Site Engineer',
    email: 'rajesh.kumar@construction.com',
    phone: '+91-9876543210',
    projectId: 'proj-1'
  },
  {
    id: 'user-2',
    username: 'priya.sharma',
    name: 'Priya Sharma',
    role: 'Site Engineer',
    email: 'priya.sharma@construction.com',
    phone: '+91-9876543211',
    projectId: 'proj-2'
  },
  {
    id: 'user-3',
    username: 'amit.patel',
    name: 'Amit Patel',
    role: 'Site Engineer',
    email: 'amit.patel@construction.com',
    phone: '+91-9876543212',
    projectId: 'proj-3'
  },
  {
    id: 'user-4',
    username: 'manager',
    name: 'Project Manager',
    role: 'Project Manager',
    email: 'manager@construction.com',
    phone: '+91-9876543213',
    projectId: null
  },
  {
    id: 'user-5',
    username: 'worker',
    name: 'Site Engineer',
    role: 'Site Engineer',
    email: 'worker@construction.com',
    phone: '+91-9876543214',
    projectId: 'proj-1'
  },
  {
    id: 'user-6',
    username: 'ganesh',
    name: 'Ganesh Sharma',
    role: 'Site Engineer',
    email: 'ganesh@construction.com',
    phone: '+91-9876543215',
    projectId: 'proj-1'
  },
  {
    id: 'user-7',
    username: 'arav',
    name: 'Arav Mehta',
    role: 'Worker',
    email: 'arav@construction.com',
    phone: '+91-9876543223',
    projectId: 'proj-1',
    workerId: 'worker-5' // Link to worker ID for QR code
  }
];

// Mock Workers data (separate from site engineers)
export const mockWorkers = [
  {
    id: 'worker-1',
    username: 'ramesh',
    name: 'Ramesh Kumar',
    role: 'Worker',
    email: 'ramesh@construction.com',
    phone: '+91-9876543220',
    project_id: 'proj-1',
    is_active: true,
    daily_task: 'RCC column work for 4th floor'
  },
  {
    id: 'worker-2',
    username: 'suresh',
    name: 'Suresh Patil',
    role: 'Worker',
    email: 'suresh@construction.com',
    phone: '+91-9876543221',
    project_id: 'proj-1',
    is_active: true,
    daily_task: 'Steel bar binding and fixing'
  },
  {
    id: 'worker-3',
    username: 'vijay',
    name: 'Vijay Singh',
    role: 'Worker',
    email: 'vijay@construction.com',
    phone: '+91-9876543222',
    project_id: 'proj-2',
    is_active: true,
    daily_task: 'Basement waterproofing'
  },
  {
    id: 'worker-4',
    username: 'ganesh_worker',
    name: 'Ganesh Sharma',
    role: 'Site Engineer',
    email: 'ganesh@construction.com',
    phone: '+91-9876543215',
    project_id: 'proj-1',
    is_active: true,
    daily_task: 'Supervise foundation excavation work'
  },
  {
    id: 'worker-5',
    username: 'arav',
    name: 'Arav Mehta',
    role: 'Worker',
    email: 'arav@construction.com',
    phone: '+91-9876543223',
    project_id: 'proj-1',
    is_active: true,
    daily_task: 'Concrete pouring and finishing work'
  }
];

export const mockSiteLocations = {
  'proj-1': { lat: 19.0760, lon: 72.8777, radius: 100 },
  'proj-2': { lat: 18.5204, lon: 73.8567, radius: 100 },
  'proj-3': { lat: 19.9975, lon: 73.7898, radius: 150 },
  'proj-4': { lat: 21.1458, lon: 79.0882, radius: 80 }
};

// Mock Tools for QR-based tool checkout system
export const mockTools = [
  {
    id: 'tool-1',
    name: 'Bosch Drill Machine',
    qrCode: 'TOOL-DRL-001',
    category: 'Power Tool',
    status: 'available',
    projectId: 'proj-1',
    serialNumber: 'BSH-DRL-2024-001',
    condition: 'Good',
    lastMaintenance: '2025-12-01'
  },
  {
    id: 'tool-2',
    name: 'Safety Helmet (Yellow)',
    qrCode: 'TOOL-SFT-001',
    category: 'Safety Equipment',
    status: 'borrowed',
    projectId: 'proj-1',
    serialNumber: 'SFT-HLM-2024-015',
    condition: 'Good',
    lastMaintenance: null
  },
  {
    id: 'tool-3',
    name: 'Angle Grinder',
    qrCode: 'TOOL-GRD-001',
    category: 'Power Tool',
    status: 'available',
    projectId: 'proj-1',
    serialNumber: 'MKT-GRD-2024-003',
    condition: 'Fair',
    lastMaintenance: '2025-11-15'
  },
  {
    id: 'tool-4',
    name: 'Measuring Tape 50m',
    qrCode: 'TOOL-MSR-001',
    category: 'Hand Tool',
    status: 'available',
    projectId: 'proj-1',
    serialNumber: 'STN-MSR-2024-008',
    condition: 'Good',
    lastMaintenance: null
  },
  {
    id: 'tool-5',
    name: 'Concrete Vibrator',
    qrCode: 'TOOL-VBR-001',
    category: 'Power Tool',
    status: 'maintenance',
    projectId: 'proj-1',
    serialNumber: 'CNV-VBR-2024-002',
    condition: 'Under Repair',
    lastMaintenance: '2026-01-20'
  },
  {
    id: 'tool-6',
    name: 'Spirit Level 1m',
    qrCode: 'TOOL-LVL-001',
    category: 'Hand Tool',
    status: 'available',
    projectId: 'proj-1',
    serialNumber: 'STB-LVL-2024-012',
    condition: 'Good',
    lastMaintenance: null
  }
];

// Mock Tool Borrowing Records
export const mockToolBorrowings = [
  {
    id: 'borrow-1',
    toolId: 'tool-2',
    toolName: 'Safety Helmet (Yellow)',
    toolQrCode: 'TOOL-SFT-001',
    workerId: 'worker-1',
    workerName: 'Ramesh Kumar',
    borrowedAt: '2026-01-25T08:30:00',
    returnedAt: null,
    conditionOnBorrow: 'Good',
    conditionOnReturn: null,
    notes: 'For site inspection work',
    borrowedBy: 'Rajesh Kumar' // Site Engineer who processed
  },
  {
    id: 'borrow-2',
    toolId: 'tool-1',
    toolName: 'Bosch Drill Machine',
    toolQrCode: 'TOOL-DRL-001',
    workerId: 'worker-2',
    workerName: 'Suresh Patil',
    borrowedAt: '2026-01-24T09:15:00',
    returnedAt: '2026-01-24T17:30:00',
    conditionOnBorrow: 'Good',
    conditionOnReturn: 'Good',
    notes: 'Wall drilling work',
    borrowedBy: 'Rajesh Kumar'
  },
  {
    id: 'borrow-3',
    toolId: 'tool-3',
    toolName: 'Angle Grinder',
    toolQrCode: 'TOOL-GRD-001',
    workerId: 'worker-1',
    workerName: 'Ramesh Kumar',
    borrowedAt: '2026-01-23T10:00:00',
    returnedAt: '2026-01-23T16:45:00',
    conditionOnBorrow: 'Good',
    conditionOnReturn: 'Fair',
    notes: 'Metal cutting',
    borrowedBy: 'Rajesh Kumar'
  }
];
