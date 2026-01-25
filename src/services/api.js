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
// CONTRACTORS
// ============================================

export const contractorsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('contractors')
            .select('*')
            .order('rating_avg', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getActive() {
        const { data, error } = await supabase
            .from('contractors')
            .select('*')
            .eq('is_active', true)
            .order('company_name', { ascending: true });

        if (error) throw error;
        return data;
    },

    async getById(id) {
        const { data, error } = await supabase
            .from('contractors')
            .select('*')
            .eq('id', id)
            .single();

        if (error) throw error;
        return data;
    },

    async create(contractor) {
        const { data, error } = await supabase
            .from('contractors')
            .insert([contractor])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('contractors')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id) {
        const { error } = await supabase
            .from('contractors')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
    },

    async getPerformanceMetrics(contractorId) {
        const { data, error } = await supabase
            .from('contractor_performance')
            .select('*')
            .eq('id', contractorId)
            .single();

        if (error) throw error;
        return data;
    },

    async updateRating(contractorId, newRating) {
        // Get current ratings to calculate new average
        const { data: ratings } = await supabase
            .from('contractor_ratings')
            .select('overall_rating')
            .eq('contractor_id', contractorId);

        const allRatings = [...(ratings || []).map(r => r.overall_rating), newRating];
        const avgRating = allRatings.reduce((a, b) => a + b, 0) / allRatings.length;

        const { data, error } = await supabase
            .from('contractors')
            .update({
                rating_avg: Math.round(avgRating * 10) / 10,
                updated_at: new Date().toISOString()
            })
            .eq('id', contractorId)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// CONTRACTOR RATINGS
// ============================================

export const contractorRatingsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('contractor_ratings')
            .select('*')
            .order('rating_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByContractor(contractorId) {
        const { data, error } = await supabase
            .from('contractor_ratings')
            .select('*')
            .eq('contractor_id', contractorId)
            .order('rating_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('contractor_ratings')
            .select('*')
            .eq('project_id', projectId)
            .single();

        if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows
        return data;
    },

    async create(rating) {
        const { data, error } = await supabase
            .from('contractor_ratings')
            .insert([rating])
            .select()
            .single();

        if (error) throw error;

        // Update contractor's average rating
        await contractorsApi.updateRating(rating.contractor_id, rating.overall_rating);

        // Update project with rating and payment advice
        await projectsApi.update(rating.project_id, {
            contractor_rating: rating.overall_rating,
            payment_advice: rating.payment_advice
        });

        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('contractor_ratings')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    }
};

// ============================================
// DEFECTS
// ============================================

export const defectsApi = {
    async getAll() {
        const { data, error } = await supabase
            .from('defects')
            .select('*')
            .order('reported_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByProject(projectId) {
        const { data, error } = await supabase
            .from('defects')
            .select('*')
            .eq('project_id', projectId)
            .order('reported_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByContractor(contractorId) {
        const { data, error } = await supabase
            .from('defects')
            .select('*')
            .eq('contractor_id', contractorId)
            .order('reported_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByStatus(status) {
        const { data, error } = await supabase
            .from('defects')
            .select('*')
            .eq('status', status)
            .order('reported_date', { ascending: false });

        if (error) throw error;
        return data;
    },

    async create(defect) {
        const { data, error } = await supabase
            .from('defects')
            .insert([defect])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async update(id, updates) {
        const { data, error } = await supabase
            .from('defects')
            .update({ ...updates, updated_at: new Date().toISOString() })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async updateStatus(id, status, resolutionNotes = null, resolvedBy = null) {
        const updates = {
            status,
            updated_at: new Date().toISOString()
        };

        if (status === 'resolved' || status === 'closed') {
            updates.resolved_date = new Date().toISOString().split('T')[0];
            updates.resolution_notes = resolutionNotes;
            updates.resolved_by = resolvedBy;
        }

        const { data, error } = await supabase
            .from('defects')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async delete(id) {
        const { error } = await supabase
            .from('defects')
            .delete()
            .eq('id', id);

        if (error) throw error;
        return true;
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
                status: 'checked-in',
                face_verified: attendanceData.face_verified || false,
                face_image_url: attendanceData.face_image_url || null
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
// WORKERS (for Site Engineer authentication)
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
                role: 'Site Engineer',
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
    },

    // Register face image for a worker
    async registerFace(workerId, faceImageUrl) {
        const { data, error } = await supabase
            .from('workers')
            .update({
                face_image_url: faceImageUrl,
                face_registered_at: new Date().toISOString(),
                updated_at: new Date().toISOString()
            })
            .eq('id', workerId)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    // Get worker by username (for facial verification)
    async getByUsername(username) {
        const { data, error } = await supabase
            .from('workers')
            .select('*')
            .eq('username', username.toLowerCase().trim())
            .eq('is_active', true)
            .single();

        if (error) return null;
        return data;
    }
};

// ============================================
// FACE STORAGE
// ============================================

export const faceStorageApi = {
    // Upload face image to Supabase Storage
    async uploadFaceImage(workerId, blob, type = 'registration') {
        const fileName = `${workerId}/${type}_${Date.now()}.jpg`;
        const filePath = fileName;

        const { data, error } = await supabase.storage
            .from('worker-faces')
            .upload(filePath, blob, {
                contentType: 'image/jpeg',
                cacheControl: '3600',
                upsert: true
            });

        if (error) throw error;

        // Get public URL
        const { data: urlData } = supabase.storage
            .from('worker-faces')
            .getPublicUrl(filePath);

        return urlData.publicUrl;
    },

    // Delete face image from storage
    async deleteFaceImage(filePath) {
        const { error } = await supabase.storage
            .from('worker-faces')
            .remove([filePath]);

        if (error) throw error;
        return true;
    }
};

// ============================================
// ML ANALYTICS
// ============================================
// Updated to match new ML model training features:
// - Delay Risk: planned_duration, actual_progress_pct, resource_availability, weather_risk_index, dependency_count
// - Material Anomaly: expected_usage, actual_usage, temperature, machine_load, operator_experience_years

export const mlAnalyticsApi = {
    /**
     * Calculate delay risk for all active projects
     * Uses feature engineering aligned with the trained RandomForest model (200k samples)
     * Features: planned_duration, actual_progress_pct, resource_availability, weather_risk_index, dependency_count
     */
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

        // Calculate risk for each project using new ML features
        const projectAnalysis = projects.map(project => {
            // Get project-specific data
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const projectDprs = dprs.filter(d => d.project_id === project.id);
            const projectMaterials = materials.filter(m => m.project_id === project.id);
            const projectWorkers = workers.filter(w => w.project_id === project.id);

            // ===== FEATURE ENGINEERING (aligned with trained model) =====

            // 1. Planned Duration (days from start to end date)
            const startDate = new Date(project.start_date);
            const endDate = new Date(project.estimated_end_date || project.end_date);
            const plannedDuration = Math.max(10, Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24)));

            // 2. Actual Progress Percentage (from tasks or project)
            const actualProgressPct = projectTasks.length > 0
                ? projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / projectTasks.length
                : (project.progress || 0);

            // 3. Resource Availability (0-1 scale based on worker attendance)
            // If workers table doesn't exist or has no data, use a moderate default
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const recentAttendance = attendance.filter(a =>
                projectWorkers.some(w => w.id === a.worker_id) &&
                new Date(a.check_in) >= sevenDaysAgo
            );
            const expectedAttendance = Math.max(1, projectWorkers.length * 7);
            // Default to 0.7 (70%) if no worker data available, otherwise calculate
            const resourceAvailability = projectWorkers.length === 0
                ? 0.7
                : Math.min(1, Math.max(0.3, recentAttendance.length / expectedAttendance));

            // 4. Weather Risk Index (0-1 scale - simulated based on season/location)
            // In production, this would come from a weather API
            const currentMonth = new Date().getMonth();
            // Higher risk during monsoon (Jun-Sep) and winter (Dec-Feb)
            let weatherRiskIndex = 0.3; // Default moderate
            if (currentMonth >= 5 && currentMonth <= 8) weatherRiskIndex = 0.7; // Monsoon
            else if (currentMonth === 11 || currentMonth <= 1) weatherRiskIndex = 0.5; // Winter
            // Add some variance based on project location hash
            const locationHash = (project.location || '').length % 10;
            weatherRiskIndex = Math.min(1, Math.max(0, weatherRiskIndex + (locationHash - 5) * 0.05));

            // 5. Dependency Count (number of blocking factors)
            let dependencyCount = 0;
            dependencyCount += projectMaterials.filter(m => m.status === 'pending').length; // Pending materials
            dependencyCount += projectTasks.filter(t => t.status === 'blocked').length; // Blocked tasks
            const latestDpr = projectDprs[0];
            const daysSinceLastDpr = latestDpr
                ? Math.floor((new Date() - new Date(latestDpr.date)) / (1000 * 60 * 60 * 24))
                : 7;
            if (daysSinceLastDpr > 3) dependencyCount += 2; // No recent updates
            dependencyCount = Math.min(14, dependencyCount); // Cap at 14 as per dataset

            // ===== RISK SCORING (mimics RandomForest decision boundaries) =====
            // Based on analysis of the 200k sample dataset patterns

            let riskScore = 0;
            let isAtRisk = false;

            // Low resource availability is a strong predictor
            // Adjusted thresholds to be more realistic
            if (resourceAvailability < 0.3) {
                riskScore += 35;
                isAtRisk = true;
            } else if (resourceAvailability < 0.5) {
                riskScore += 15;
            }

            // High weather risk combined with low progress
            if (weatherRiskIndex > 0.7 && actualProgressPct < 50) {
                riskScore += 25;
                isAtRisk = true;
            } else if (weatherRiskIndex > 0.5) {
                riskScore += 10;
            }

            // High dependency count is critical
            if (dependencyCount >= 10) {
                riskScore += 30;
                isAtRisk = true;
            } else if (dependencyCount >= 5) {
                riskScore += 15;
            } else {
                riskScore += dependencyCount * 2;
            }

            // Short duration with low progress
            const expectedProgress = Math.min(100, (new Date() - startDate) / (endDate - startDate) * 100);
            const progressGap = expectedProgress - actualProgressPct;
            if (progressGap > 30) {
                riskScore += 25;
                isAtRisk = true;
            } else if (progressGap > 15) {
                riskScore += 12;
            } else if (progressGap > 0) {
                riskScore += progressGap * 0.4;
            }

            // Short planned duration with many dependencies is risky
            if (plannedDuration < 60 && dependencyCount > 5) {
                riskScore += 15;
                isAtRisk = true;
            }

            riskScore = Math.min(100, Math.round(riskScore));

            // Determine risk level based on score and isAtRisk flag
            // Adjusted threshold from 55 to 60 to reduce false positives
            let riskLevel = 'LOW';
            if (riskScore >= 60 || isAtRisk) riskLevel = 'HIGH';
            else if (riskScore >= 30) riskLevel = 'MEDIUM';

            // Confidence based on data availability
            const dataPoints = projectTasks.length + projectDprs.length + projectMaterials.length;
            const confidence = Math.min(95, 60 + Math.min(dataPoints * 3, 35));

            return {
                project_id: project.id,
                project_name: project.name,
                risk_level: riskLevel,
                risk_score: riskScore,
                confidence: confidence,
                factors: {
                    planned_duration: plannedDuration,
                    actual_progress: Math.round(actualProgressPct * 10) / 10,
                    expected_progress: Math.round(expectedProgress * 10) / 10,
                    progress_gap: Math.round(progressGap * 10) / 10,
                    resource_availability: Math.round(resourceAvailability * 100),
                    weather_risk_index: Math.round(weatherRiskIndex * 100),
                    dependency_count: dependencyCount,
                    attendance_rate: Math.round(resourceAvailability * 100),
                    days_since_last_dpr: daysSinceLastDpr,
                    pending_materials: projectMaterials.filter(m => m.status === 'pending').length,
                    delay_days: Math.max(0, Math.ceil((new Date() - endDate) / (1000 * 60 * 60 * 24))),
                    worker_count: projectWorkers.length
                }
            };
        });

        return projectAnalysis;
    },

    /**
     * Detect material anomalies across all projects
     * Uses feature engineering aligned with the trained IsolationForest model (200k samples)
     * Features: expected_usage, actual_usage, temperature, machine_load, operator_experience_years
     */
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

        // Analyze each project's material usage with new ML features
        const anomalies = [];

        Object.entries(projectMaterialMap).forEach(([projectId, projectMaterials]) => {
            const project = projects.find(p => p.id === projectId);
            if (!project) return;

            const projectWorkers = workers.filter(w => w.project_id === projectId);
            const workerCount = projectWorkers.length || 1;

            // ===== FEATURE ENGINEERING (aligned with trained model) =====

            // 1. Expected Usage (based on project progress and historical data)
            const projectStartDate = new Date(project.start_date);
            const today = new Date();
            const projectDays = Math.max(1, Math.floor((today - projectStartDate) / (1000 * 60 * 60 * 24)));
            const totalRequested = projectMaterials.reduce((sum, m) => sum + (m.quantity || 0), 0);
            const avgDailyRequest = totalRequested / projectDays;
            const expectedUsage = avgDailyRequest * projectDays * (project.progress / 100 + 0.1);

            // 2. Actual Usage (from approved materials)
            const approvedMaterials = projectMaterials.filter(m => m.status === 'approved');
            const actualUsage = approvedMaterials.reduce((sum, m) => sum + (m.quantity || 0), 0);

            // 3. Temperature simulation (environmental factor affecting material usage)
            // In production, this would come from IoT sensors or weather API
            const currentMonth = new Date().getMonth();
            let temperature = 25; // Default moderate
            if (currentMonth >= 3 && currentMonth <= 5) temperature = 35 + Math.random() * 10; // Summer
            else if (currentMonth >= 6 && currentMonth <= 8) temperature = 28 + Math.random() * 8; // Monsoon
            else if (currentMonth >= 9 && currentMonth <= 10) temperature = 25 + Math.random() * 5; // Post-monsoon
            else temperature = 15 + Math.random() * 10; // Winter

            // 4. Machine Load (0.3-1.5 scale based on material request frequency)
            const recentMaterials = projectMaterials.filter(m => {
                const reqDate = new Date(m.request_date);
                const daysAgo = (today - reqDate) / (1000 * 60 * 60 * 24);
                return daysAgo <= 7;
            });
            const machineLoad = Math.min(1.5, Math.max(0.3, 0.5 + (recentMaterials.length / workerCount) * 0.2));

            // 5. Operator Experience (average years based on worker data)
            // Simulated as workers don't have experience field yet
            const operatorExperience = Math.min(24, Math.max(1, 8 + (workerCount - 5) + Math.floor(Math.random() * 5)));

            // ===== ANOMALY SCORING (mimics IsolationForest patterns) =====
            // Based on analysis of the 200k sample dataset

            let anomalyScore = 0;
            const issues = [];

            // Usage deviation is the primary indicator
            const usageDeviation = actualUsage > 0 ? Math.abs(actualUsage - expectedUsage) / expectedUsage : 0;
            if (usageDeviation > 1.5) {
                anomalyScore += 4;
                issues.push(`Severe usage deviation: ${Math.round(usageDeviation * 100)}% from expected`);
            } else if (usageDeviation > 0.8) {
                anomalyScore += 2;
                issues.push(`High usage deviation: ${Math.round(usageDeviation * 100)}% from expected`);
            }

            // Extreme temperature affects material consumption
            if (temperature > 40 || temperature < 5) {
                anomalyScore += 2;
                issues.push(`Extreme temperature conditions: ${temperature.toFixed(1)}°C`);
            }

            // High machine load with low operator experience is risky
            if (machineLoad > 1.2 && operatorExperience < 5) {
                anomalyScore += 3;
                issues.push('High machine load with inexperienced operators');
            } else if (machineLoad > 1.3) {
                anomalyScore += 1;
                issues.push('Elevated machine load detected');
            }

            // Low experience operators with high material requests
            if (operatorExperience < 3 && recentMaterials.length > 5) {
                anomalyScore += 2;
                issues.push('High material requests by junior operators');
            }

            // Pending materials accumulation
            const pendingMaterials = projectMaterials.filter(m => m.status === 'pending');
            if (pendingMaterials.length > approvedMaterials.length && pendingMaterials.length > 3) {
                anomalyScore += 2;
                issues.push('High pending material ratio');
            }

            // Sudden spikes in requests
            if (recentMaterials.length > 0) {
                const latestRequest = recentMaterials[0];
                const avgQuantity = totalRequested / Math.max(1, projectMaterials.length);
                if (latestRequest.quantity > avgQuantity * 3) {
                    anomalyScore += 2;
                    issues.push('Recent material request spike detected');
                }
            }

            anomalyScore = Math.min(10, anomalyScore);
            const isAnomaly = anomalyScore >= 4;

            // Calculate efficiency and productivity metrics
            const usageEfficiency = expectedUsage > 0
                ? Math.round(Math.min(100, (actualUsage / expectedUsage) * 100))
                : 100;
            const workerProductivity = (actualUsage / workerCount).toFixed(1);
            const balanceRatio = approvedMaterials.length > 0
                ? Math.round((pendingMaterials.length / approvedMaterials.length) * 100)
                : 0;

            anomalies.push({
                project_id: projectId,
                project_name: project.name,
                status: isAnomaly ? 'SUSPICIOUS' : 'NORMAL',
                anomaly_score: anomalyScore,
                confidence: Math.min(95, 65 + projectMaterials.length * 3),
                issues: issues,
                metrics: {
                    expected_usage: Math.round(expectedUsage),
                    actual_usage: actualUsage,
                    usage_deviation: Math.round(usageDeviation * 100),
                    temperature: temperature.toFixed(1),
                    machine_load: machineLoad.toFixed(2),
                    operator_experience: operatorExperience,
                    total_issued: totalRequested,
                    avg_daily_usage: avgDailyRequest.toFixed(1),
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
        // Fetch active projects and all tasks in parallel
        const [projectsRes, tasksRes] = await Promise.all([
            supabase
                .from('projects')
                .select('*')
                .eq('status', 'active')
                .limit(5),
            supabase
                .from('tasks')
                .select('id, project_id, progress')
        ]);

        if (projectsRes.error) throw projectsRes.error;
        if (tasksRes.error) throw tasksRes.error;

        const projects = projectsRes.data || [];
        const tasks = tasksRes.data || [];

        // Calculate dynamic progress for each project based on its tasks
        const projectsWithCalculatedProgress = projects.map(project => {
            const projectTasks = tasks.filter(t => t.project_id === project.id);
            const calculatedProgress = projectTasks.length > 0
                ? Math.round(projectTasks.reduce((sum, t) => sum + (t.progress || 0), 0) / projectTasks.length)
                : project.progress || 0; // Fallback to stored progress if no tasks

            return {
                ...project,
                progress: calculatedProgress
            };
        });

        // Sort by calculated progress (descending)
        projectsWithCalculatedProgress.sort((a, b) => b.progress - a.progress);

        return projectsWithCalculatedProgress;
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

// ============================================
// PERMIT REQUESTS (OTP Permit-to-Work)
// ============================================

export const permitRequestsApi = {
    // Generate a random 6-digit OTP
    generateOTP() {
        return Math.floor(100000 + Math.random() * 900000).toString();
    },

    async create(requestData) {
        const otpCode = this.generateOTP();
        const expiresAt = new Date();
        expiresAt.setHours(expiresAt.getHours() + 24);

        const { data, error } = await supabase
            .from('permit_requests')
            .insert([{
                ...requestData,
                otp_code: otpCode,
                status: 'pending',
                expires_at: expiresAt.toISOString()
            }])
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async getAll() {
        const { data, error } = await supabase
            .from('permit_requests')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getByRequester(requesterId) {
        const { data, error } = await supabase
            .from('permit_requests')
            .select('*')
            .eq('requester_id', requesterId)
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async getPending() {
        const { data, error } = await supabase
            .from('permit_requests')
            .select('*')
            .eq('status', 'pending')
            .order('created_at', { ascending: false });

        if (error) throw error;
        return data;
    },

    async approve(id, approvedBy) {
        const { data, error } = await supabase
            .from('permit_requests')
            .update({
                status: 'approved',
                approved_by: approvedBy,
                approved_at: new Date().toISOString()
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async reject(id, rejectedBy, reason) {
        const { data, error } = await supabase
            .from('permit_requests')
            .update({
                status: 'rejected',
                approved_by: rejectedBy,
                rejection_reason: reason
            })
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        return data;
    },

    async verifyOtp(id, otp) {
        const { data, error } = await supabase
            .from('permit_requests')
            .select('*')
            .eq('id', id)
            .eq('otp_code', otp)
            .single();

        if (error || !data) return false;

        // Check if expired
        if (new Date(data.expires_at) < new Date()) {
            return false;
        }

        return true;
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
    dashboard: dashboardApi,
    faceStorage: faceStorageApi,
    permitRequests: permitRequestsApi
};

export default api;
