import { supabase } from '../lib/supabaseClient';

/**
 * Petty Cash API Service
 * Handles all petty cash wallet and expense operations with Supabase
 */

const pettyCashApi = {
    /**
     * Get wallet balance for a site engineer
     * @param {string} username - Worker username
     * @returns {Promise<Object>} Wallet data
     */
    async getWalletBalance(username) {
        try {
            const { data, error } = await supabase
                .from('petty_cash_wallets')
                .select('*')
                .eq('worker_username', username)
                .single();

            if (error) {
                // If wallet doesn't exist, create it
                if (error.code === 'PGRST116') {
                    return await this.createWallet(username);
                }
                throw error;
            }

            return data;
        } catch (error) {
            console.error('Error fetching wallet balance:', error);
            throw error;
        }
    },

    /**
     * Create a new wallet for a site engineer
     * @param {string} username - Worker username
     * @returns {Promise<Object>} Created wallet data
     */
    async createWallet(username) {
        try {
            // First get worker details
            const { data: worker, error: workerError } = await supabase
                .from('workers')
                .select('id, name, username')
                .eq('username', username)
                .single();

            if (workerError) throw workerError;

            // Create wallet
            const { data, error } = await supabase
                .from('petty_cash_wallets')
                .insert({
                    worker_id: worker.id,
                    worker_name: worker.name,
                    worker_username: worker.username,
                    initial_balance: 5000.00,
                    current_balance: 5000.00,
                    total_spent: 0.00,
                    total_credited: 5000.00
                })
                .select()
                .single();

            if (error) throw error;
            return data;
        } catch (error) {
            console.error('Error creating wallet:', error);
            throw error;
        }
    },

    /**
     * Get all expenses for a site engineer
     * @param {string} username - Worker username
     * @param {number} limit - Number of expenses to fetch
     * @returns {Promise<Array>} List of expenses
     */
    async getExpenses(username, limit = 50) {
        try {
            const { data, error } = await supabase
                .from('petty_cash_expenses')
                .select('*')
                .eq('worker_username', username)
                .order('expense_date', { ascending: false })
                .limit(limit);

            if (error) throw error;
            return data || [];
        } catch (error) {
            console.error('Error fetching expenses:', error);
            throw error;
        }
    },

    /**
     * Upload photo to Supabase storage
     * @param {File} file - Photo file
     * @param {string} username - Worker username
     * @param {string} transactionId - Transaction ID
     * @returns {Promise<Object>} Upload result with URL
     */
    async uploadPhoto(file, username, transactionId) {
        try {
            const timestamp = Date.now();
            const fileExt = file.name.split('.').pop();
            const fileName = `${transactionId}_${timestamp}.${fileExt}`;
            const filePath = `${username}/${fileName}`;

            console.log('Uploading photo:', { filePath, fileSize: file.size });

            const { data, error } = await supabase.storage
                .from('petty-cash-photos')
                .upload(filePath, file, {
                    cacheControl: '3600',
                    upsert: false
                });

            if (error) throw error;

            // Get public URL
            const { data: urlData } = supabase.storage
                .from('petty-cash-photos')
                .getPublicUrl(filePath);

            console.log('Photo uploaded successfully:', urlData.publicUrl);

            return {
                path: filePath,
                url: urlData.publicUrl
            };
        } catch (error) {
            console.error('Error uploading photo:', error);
            throw error;
        }
    },

    /**
     * Create a new expense with photo and geolocation
     * @param {Object} expenseData - Expense details
     * @returns {Promise<Object>} Created expense
     */
    async createExpense(expenseData) {
        try {
            const {
                workerId,
                workerName,
                workerUsername,
                projectId,
                projectName,
                description,
                amount,
                category,
                location,
                photo,
                transactionId
            } = expenseData;

            console.log('Creating expense:', {
                workerUsername,
                amount,
                category,
                hasPhoto: !!photo,
                location
            });

            // Upload photo if provided
            let photoUrl = null;
            let photoPath = null;

            if (photo) {
                const uploadResult = await this.uploadPhoto(photo, workerUsername, transactionId);
                photoUrl = uploadResult.url;
                photoPath = uploadResult.path;
            }

            // Insert expense record
            const { data, error } = await supabase
                .from('petty_cash_expenses')
                .insert({
                    worker_id: workerId,
                    worker_name: workerName,
                    worker_username: workerUsername,
                    project_id: projectId,
                    project_name: projectName,
                    description,
                    amount: parseFloat(amount),
                    category,
                    location,
                    photo_url: photoUrl,
                    photo_path: photoPath,
                    transaction_id: transactionId,
                    status: 'completed'
                })
                .select()
                .single();

            if (error) throw error;

            console.log('Expense created successfully:', data.id);
            return data;
        } catch (error) {
            console.error('Error creating expense:', error);
            throw error;
        }
    },

    /**
     * Get expense statistics for a worker
     * @param {string} username - Worker username
     * @returns {Promise<Object>} Expense statistics
     */
    async getExpenseStats(username) {
        try {
            const { data, error } = await supabase
                .from('petty_cash_expenses')
                .select('amount, category, expense_date')
                .eq('worker_username', username);

            if (error) throw error;

            const stats = {
                totalExpenses: data.length,
                totalAmount: data.reduce((sum, exp) => sum + parseFloat(exp.amount), 0),
                byCategory: {}
            };

            // Group by category
            data.forEach(exp => {
                if (!stats.byCategory[exp.category]) {
                    stats.byCategory[exp.category] = {
                        count: 0,
                        total: 0
                    };
                }
                stats.byCategory[exp.category].count++;
                stats.byCategory[exp.category].total += parseFloat(exp.amount);
            });

            return stats;
        } catch (error) {
            console.error('Error fetching expense stats:', error);
            throw error;
        }
    },

    /**
     * Update wallet balance (for Project Manager allocation)
     * @param {string} username - Worker username
     * @param {number} newBalance - New balance amount
     * @returns {Promise<Object>} Updated wallet data
     */
    async updateWalletBalance(username, newBalance) {
        try {
            console.log('Updating wallet balance:', { username, newBalance });

            // Get current wallet data
            const currentWallet = await this.getWalletBalance(username);

            // Calculate the difference
            const difference = newBalance - currentWallet.current_balance;

            // Update wallet
            const { data, error } = await supabase
                .from('petty_cash_wallets')
                .update({
                    current_balance: newBalance,
                    total_credited: currentWallet.total_credited + (difference > 0 ? difference : 0),
                    updated_at: new Date().toISOString()
                })
                .eq('worker_username', username)
                .select()
                .single();

            if (error) throw error;

            console.log('Wallet balance updated successfully:', data.id);
            return data;
        } catch (error) {
            console.error('Error updating wallet balance:', error);
            throw error;
        }
    },

    /**
     * Clear all expense history for a worker (for Project Manager)
     * @param {string} username - Worker username
     * @returns {Promise<Object>} Result with count of deleted expenses
     */
    async clearExpenseHistory(username) {
        try {
            console.log('Clearing expense history for:', username);

            // Delete all expenses for this worker
            const { data, error } = await supabase
                .from('petty_cash_expenses')
                .delete()
                .eq('worker_username', username)
                .select();

            if (error) throw error;

            console.log('Expense history cleared:', data?.length || 0, 'expenses deleted');
            return {
                success: true,
                deletedCount: data?.length || 0
            };
        } catch (error) {
            console.error('Error clearing expense history:', error);
            throw error;
        }
    }
};

export default pettyCashApi;
