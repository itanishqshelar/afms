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
    dashboard: dashboardApi
};

export default api;
