/**
 * Centralized API service for Supabase database operations
 * This replaces the static mockData imports with real database calls
 */

import { supabase } from '../lib/supabaseClient';

// ============================================
// PROJECTS
// ============================================

export const projectsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getById(id) {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async getByStatus(status) {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('status', status);

        if (error) throw error;
        return data;
    },

    async create(project) {
        const { data, error } = await supabase
            .from('projects')
            .insert([project])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('projects')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id) {
        const { error } = await supabase
            .from('projects')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    }
};

// ============================================
// TASKS
// ============================================

export const tasksApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('project_id', projectId);

        if (error) throw error;
        return data;
    },

    async getByStatus(status) {
        const { data, error } = await supabase
            .from('tasks')
            .select('*')
            .eq('status', status);

        if (error) throw error;
        return data;
    },

    async create(task) {
        const { data, error } = await supabase
            .from('tasks')
            .insert([task])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('tasks')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id) {
        const { error } = await supabase
            .from('tasks')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    },

    // Recalculate and update project progress based on its tasks
    async updateProjectProgress(projectId) {
        // Fetch all tasks for this project
        const { data: tasks, error: tasksError } = await supabase
            .from('tasks')
            .select('progress')
            .eq('project_id', projectId);

        if (tasksError) throw tasksError;

        // Calculate average progress
        const progress = tasks && tasks.length > 0
            ? Math.round(tasks.reduce((sum, t) => sum + (t.progress || 0), 0) / tasks.length)
            : 0;

        // Update the project's progress
        const { data, error } = await supabase
            .from('projects')
            .update({ progress, updated_at: new Date().toISOString() })
            .eq('id', projectId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// MATERIAL REQUESTS
// ============================================

export const materialsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('material_requests')
            .select('*')
            .order('request_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByStatus(status) {
        const { data, error } = await supabase
            .from('material_requests')
            .select('*')
            .eq('status', status);

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('material_requests')
            .select('*')
            .eq('project_id', projectId);

        if (error) throw error;
        return data;
    },

    async create(request) {
        const { data, error } = await supabase
            .from('material_requests')
            .insert([request])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateStatus(id, status, approvedBy = null) {
        const updates = {
            status,
            ...(approvedBy && { approved_by: approvedBy, approval_date: new Date().toISOString() })
        };

        const { data, error } = await supabase
            .from('material_requests')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// ATTENDANCE
// ============================================

export const attendanceApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .order('check_in', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getToday() {
        const today = new Date().toISOString().split('T')[0];
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .gte('check_in', `${today}T00:00:00`)
            .lte('check_in', `${today}T23:59:59`);

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('attendance')
            .select('*')
            .eq('project_id', projectId);

        if (error) throw error;
        return data;
    },

    async checkIn(attendanceData) {
        const { data, error } = await supabase
            .from('attendance')
            .insert([{
                ...attendanceData,
                check_in: new Date().toISOString(),
                status: 'checked-in'
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async checkOut(id) {
        const { data, error } = await supabase
            .from('attendance')
            .update({
                check_out: new Date().toISOString(),
                status: 'present'
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// DAILY PROGRESS REPORTS (DPR)
// ============================================

export const dprsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('dprs')
            .select('*')
            .order('date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('dprs')
            .select('*')
            .eq('project_id', projectId)
            .order('date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByDate(date) {
        const { data, error } = await supabase
            .from('dprs')
            .select('*')
            .eq('date', date);

        if (error) throw error;
        return data;
    },

    async create(dpr) {
        const { data, error } = await supabase
            .from('dprs')
            .insert([dpr])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateStatus(id, status) {
        const { data, error } = await supabase
            .from('dprs')
            .update({ status })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// STORAGE (for photo uploads)
// ============================================

export const storageApi = {
    async uploadDprPhoto(file, dprId) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${dprId}/${Date.now()}.${fileExt}`;
        const filePath = `dpr-photos/${fileName}`;

        const { data, error } = await supabase.storage
            .from('dpr-photos')
            .upload(filePath, file, {
                cacheControl: '3600',
                upsert: false
            });

        if (error) throw error;

        // Get public URL
        const { data: urlData } = supabase.storage
            .from('dpr-photos')
            .getPublicUrl(filePath);

        return urlData.publicUrl;
    },

    async uploadMultipleDprPhotos(files, dprId) {
        const uploadPromises = files.map(file => this.uploadDprPhoto(file, dprId));
        return Promise.all(uploadPromises);
    },

    async deleteDprPhoto(filePath) {
        const { error } = await supabase.storage
            .from('dpr-photos')
            .remove([filePath]);

        if (error) throw error;
        return true;
    }
};

// ============================================
// INVOICES
// ============================================

export const invoicesApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('invoices')
            .select('*')
            .order('issue_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByStatus(status) {
        const { data, error } = await supabase
            .from('invoices')
            .select('*')
            .eq('status', status);

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('invoices')
            .select('*')
            .eq('project_id', projectId);

        if (error) throw error;
        return data;
    },

    async create(invoice) {
        const { data, error } = await supabase
            .from('invoices')
            .insert([invoice])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async markAsPaid(id) {
        const { data, error } = await supabase
            .from('invoices')
            .update({
                status: 'paid',
                paid_date: new Date().toISOString().split('T')[0]
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// WORKERS (for Site Worker authentication)
// ============================================

export const workersApi = {
    async login(username, password) {
        try {
            const { data, error } = await supabase
                .from('workers')
                .select('*')
                .eq('username', username.toLowerCase().trim())
                .eq('password', password)
                .eq('is_active', true)
                .single();

            if (error || !data) return null;
            return data;
        } catch (err) {
            console.error('Worker login error:', err);
            return null;
        }
    },

    async getAll() {
        const { data, error } = await supabase
            .from('workers')
            .select('*')
            .eq('is_active', true)
            .order('name');

        if (error) throw error;
        return data;
    },

    async getById(id) {
        const { data, error } = await supabase
            .from('workers')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async create(worker) {
        const { data, error } = await supabase
            .from('workers')
            .insert([{
                ...worker,
                username: worker.username.toLowerCase().trim(),
                role: 'Site Worker',
                is_active: true
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('workers')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async deactivate(id) {
        const { data, error } = await supabase
            .from('workers')
            .update({ is_active: false })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async assignProject(workerId, projectId) {
        const { data, error } = await supabase
            .from('workers')
            .update({
                project_id: projectId,
                updated_at: new Date().toISOString()
            })
            .eq('id', workerId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateLocation(workerId, location) {
        const { data, error } = await supabase
            .from('workers')
            .update({
                current_location: location,
                location_updated_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })
            .eq('id', workerId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// ML ANALYTICS
// ============================================

export const mlAnalyticsApi = {
    // Calculate delay risk for all active projects
    async getDelayRiskAnalysis() {
        // Fetch all required data in parallel
        const [projectsRes, tasksRes, dprsRes, materialsRes, attendanceRes, workersRes] = await Promise.all([
            supabase.from('projects').select('*').eq('status', 'active'),
            supabase.from('tasks').select('*'),
            supabase.from('dprs').select('*').order('date', { ascending: false }),
            supabase.from('material_requests').select('*'),
            supabase.from('attendance').select('*'),
            supabase.from('workers').select('*').eq('is_active', true)
        ]);

        if (projectsRes.error) throw projectsRes.error;
        if (tasksRes.error) throw tasksRes.error;
        if (dprsRes.error) throw dprsRes.error;
        if (materialsRes.error) throw materialsRes.error;
        if (attendanceRes.error) throw attendanceRes.error;
        if (workersRes.error) throw workersRes.error;

        const projects = projectsRes.data || [];
        const tasks = tasksRes.data || [];
        const dprs = dprsRes.data || [];
        const materials = materialsRes.data || [];
        const attendance = attendanceRes.data || [];
        const workers = workersRes.data || [];

        // Calculate risk for each project
        const projectAnalysis = projects.map(project => {
            // Get project-specific data
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const projectDprs = dprs.filter(d => d.project_id === project.id);
            const projectMaterials = materials.filter(m => m.project_id === project.id);
            const projectWorkers = workers.filter(w => w.project_id === project.id);

            // Calculate metrics
            const plannedProgress = project.progress || 0;

            // Calculate actual progress from tasks
            const actualProgress = projectTasks.length > 0
                ? Math.round(projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / projectTasks.length)
                : plannedProgress;

            // Calculate attendance rate (last 7 days)
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const recentAttendance = attendance.filter(a =>
                projectWorkers.some(w => w.id === a.worker_id) &&
                new Date(a.check_in) >= sevenDaysAgo
            );
            const expectedAttendance = projectWorkers.length * 7;
            const attendanceRate = expectedAttendance > 0
                ? Math.min(100, Math.round((recentAttendance.length / expectedAttendance) * 100))
                : 85; // Default if no workers assigned

            // Days since last DPR
            const latestDpr = projectDprs[0];
            const daysSinceLastDpr = latestDpr
                ? Math.floor((new Date() - new Date(latestDpr.date)) / (1000 * 60 * 60 * 24))
                : 7; // Default to 7 if no DPRs

            // Pending materials count
            const pendingMaterials = projectMaterials.filter(m => m.status === 'pending').length;

            // Calculate delay days (based on end date)
            const endDate = new Date(project.end_date);
            const today = new Date();
            const delayDays = endDate < today && project.progress < 100
                ? Math.floor((today - endDate) / (1000 * 60 * 60 * 24))
                : 0;

            // Progress gap
            const progressGap = plannedProgress - actualProgress;

            // Calculate risk score (0-100)
            let riskScore = 0;
            riskScore += Math.max(0, progressGap) * 1.5; // Progress gap contributes up to 30
            riskScore += Math.max(0, 100 - attendanceRate) * 0.3; // Low attendance contributes up to 30
            riskScore += Math.min(daysSinceLastDpr * 3, 15); // Days since DPR contributes up to 15
            riskScore += Math.min(pendingMaterials * 3, 15); // Pending materials contributes up to 15
            riskScore += Math.min(delayDays * 2, 20); // Delay days contributes up to 20
            riskScore = Math.min(100, Math.round(riskScore));

            // Determine risk level
            let riskLevel = 'LOW';
            if (riskScore >= 60) riskLevel = 'HIGH';
            else if (riskScore >= 35) riskLevel = 'MEDIUM';

            // Confidence based on data availability
            const hasData = projectTasks.length > 0 || projectDprs.length > 0;
            const confidence = hasData ? Math.min(95, 70 + projectDprs.length * 2) : 60;

            return {
                project_id: project.id,
                project_name: project.name,
                risk_level: riskLevel,
                risk_score: riskScore,
                confidence: confidence,
                factors: {
                    progress_gap: progressGap,
                    planned_progress: plannedProgress,
                    actual_progress: actualProgress,
                    attendance_rate: attendanceRate,
                    days_since_last_dpr: daysSinceLastDpr,
                    pending_materials: pendingMaterials,
                    delay_days: delayDays,
                    worker_count: projectWorkers.length
                }
            };
        });

        return projectAnalysis;
    },

    // Detect material anomalies across all projects
    async getMaterialAnomalyAnalysis() {
        // Fetch material requests and related data
        const [materialsRes, projectsRes, workersRes] = await Promise.all([
            supabase.from('material_requests').select('*').order('request_date', { ascending: false }),
            supabase.from('projects').select('*'),
            supabase.from('workers').select('*').eq('is_active', true)
        ]);

        if (materialsRes.error) throw materialsRes.error;
        if (projectsRes.error) throw projectsRes.error;
        if (workersRes.error) throw workersRes.error;

        const materials = materialsRes.data || [];
        const projects = projectsRes.data || [];
        const workers = workersRes.data || [];

        // Group materials by project
        const projectMaterialMap = {};
        materials.forEach(m => {
            if (!projectMaterialMap[m.project_id]) {
                projectMaterialMap[m.project_id] = [];
            }
            projectMaterialMap[m.project_id].push(m);
        });

        // Analyze each project's material usage
        const anomalies = [];

        Object.entries(projectMaterialMap).forEach(([projectId, projectMaterials]) => {
            const project = projects.find(p => p.id === projectId);
            if (!project) return;

            const projectWorkers = workers.filter(w => w.project_id === projectId);
            const workerCount = projectWorkers.length || 1;

            // Calculate metrics
            const totalIssued = projectMaterials.reduce((sum, m) => sum + (m.quantity || 0), 0);
            const approvedMaterials = projectMaterials.filter(m => m.status === 'approved');
            const pendingMaterials = projectMaterials.filter(m => m.status === 'pending');

            // Calculate average daily usage (assuming materials span project duration)
            const projectStartDate = new Date(project.start_date);
            const today = new Date();
            const projectDays = Math.max(1, Math.floor((today - projectStartDate) / (1000 * 60 * 60 * 24)));
            const avgDailyUsage = totalIssued / projectDays;

            // Worker productivity (materials per worker)
            const workerProductivity = (totalIssued / workerCount).toFixed(1);

            // Usage efficiency based on project progress
            const expectedUsage = (project.progress / 100) * totalIssued * 1.2; // 20% buffer
            const usageEfficiency = totalIssued > 0
                ? Math.round((expectedUsage / totalIssued) * 100)
                : 100;

            // Balance ratio (pending vs approved)
            const balanceRatio = approvedMaterials.length > 0
                ? Math.round((pendingMaterials.length / approvedMaterials.length) * 100)
                : 0;

            // Anomaly detection logic
            let isAnomaly = false;
            let anomalyScore = 0;
            const issues = [];

            // Check for high pending ratio
            if (pendingMaterials.length > approvedMaterials.length) {
                anomalyScore += 3;
                issues.push('High pending material ratio');
            }

            // Check for low usage efficiency
            if (usageEfficiency < 60) {
                anomalyScore += 3;
                issues.push('Low material usage efficiency');
            }

            // Check for unusually high material requests
            if (avgDailyUsage > workerCount * 50) { // Threshold: 50 units per worker per day
                anomalyScore += 2;
                issues.push('Unusually high daily material usage');
            }

            // Check for sudden spikes (if latest request is much larger than average)
            const latestRequest = projectMaterials[0];
            const avgQuantity = totalIssued / projectMaterials.length;
            if (latestRequest && latestRequest.quantity > avgQuantity * 3) {
                anomalyScore += 2;
                issues.push('Recent material request spike detected');
            }

            if (anomalyScore >= 3) {
                isAnomaly = true;
            }

            anomalies.push({
                project_id: projectId,
                project_name: project.name,
                status: isAnomaly ? 'SUSPICIOUS' : 'NORMAL',
                anomaly_score: Math.min(10, anomalyScore),
                confidence: Math.min(95, 70 + projectMaterials.length * 2),
                issues: issues,
                metrics: {
                    total_issued: totalIssued,
                    avg_daily_usage: avgDailyUsage.toFixed(1),
                    usage_efficiency: usageEfficiency,
                    worker_productivity: workerProductivity,
                    balance_ratio: balanceRatio,
                    pending_count: pendingMaterials.length,
                    approved_count: approvedMaterials.length,
                    worker_count: workerCount
                }
            });
        });

        // Sort by anomaly score descending
        anomalies.sort((a, b) => b.anomaly_score - a.anomaly_score);

        return anomalies;
    }
};

// ============================================
// DASHBOARD AGGREGATIONS
// ============================================

export const dashboardApi = {
    async getStats() {
        // Fetch all needed data in parallel
        const [projectsRes, tasksRes, materialsRes, attendanceRes] = await Promise.all([
            supabase.from('projects').select('id, status'),
            supabase.from('tasks').select('id, status'),
            supabase.from('material_requests').select('id, status'),
            attendanceApi.getToday()
        ]);

        if (projectsRes.error) throw projectsRes.error;
        if (tasksRes.error) throw tasksRes.error;
        if (materialsRes.error) throw materialsRes.error;

        const projects = projectsRes.data || [];
        const tasks = tasksRes.data || [];
        const materials = materialsRes.data || [];
        const todayAttendance = attendanceRes || [];

        return {
            activeProjects: projects.filter(p => p.status === 'active').length,
            todayAttendance: todayAttendance.length,
            pendingMaterials: materials.filter(m => m.status === 'pending').length,
            tasksInProgress: tasks.filter(t => t.status === 'in-progress').length
        };
    },

    async getActiveProjects() {
        const { data, error } = await supabase
            .from('projects')
            .select('*')
            .eq('status', 'active')
            .order('progress', { ascending: false })
            .limit(5);

        if (error) throw error;
        return data;
    },

    async getPendingMaterialRequests() {
        const { data, error } = await supabase
            .from('material_requests')
            .select('*')
            .eq('status', 'pending')
            .order('request_date', { ascending: false });

        if (error) throw error;
        return data;
    }
};

// Export a combined API object for convenience
export const api = {
    projects: projectsApi,
    tasks: tasksApi,
    materials: materialsApi,
    attendance: attendanceApi,
    dprs: dprsApi,
    storage: storageApi,
    invoices: invoicesApi,
    workers: workersApi,
    mlAnalytics: mlAnalyticsApi,
    dashboard: dashboardApi
};

export default api;
