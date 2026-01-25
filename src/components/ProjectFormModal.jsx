import React, { useState, useEffect } from 'react';
import LocationAutocomplete from './LocationAutocomplete';
import { contractorsApi } from '../services/api';

const ProjectFormModal = ({ isOpen, onClose, onSubmit, project }) => {
    const [formData, setFormData] = useState({
        name: '',
        code: '',
        location: '',
        location_lat: null,
        location_lng: null,
        status: 'active',
        client: '',
        site_engineer: '',
        contractor: '',
        contractor_id: '',
        start_date: '',
        estimated_end_date: '',
        budget: '',
        progress: 0
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [contractors, setContractors] = useState([]);

    // Load contractors on component mount
    useEffect(() => {
        loadContractors();
    }, []);

    const loadContractors = async () => {
        try {
            const data = await contractorsApi.getActive();
            setContractors(data);
        } catch (error) {
            console.error('Error loading contractors:', error);
        }
    };

    // Populate form when editing
    useEffect(() => {
        if (project) {
            setFormData({
                name: project.name || '',
                code: project.code || '',
                location: project.location || '',
                location_lat: project.location_lat || null,
                location_lng: project.location_lng || null,
                status: project.status || 'active',
                client: project.client || '',
                site_engineer: project.site_engineer || project.siteEngineer || '',
                contractor: project.contractor || '',
                contractor_id: project.contractor_id || '',
                start_date: project.start_date || project.startDate || '',
                estimated_end_date: project.estimated_end_date || project.estimatedEndDate || '',
                budget: project.budget || '',
                progress: project.progress || 0
            });
        } else {
            // Reset form for new project
            setFormData({
                name: '',
                code: '',
                location: '',
                location_lat: null,
                location_lng: null,
                status: 'active',
                client: '',
                site_engineer: '',
                contractor: '',
                contractor_id: '',
                start_date: '',
                estimated_end_date: '',
                budget: '',
                progress: 0
            });
        }
    }, [project, isOpen]);

    // Auto-generate project code from name
    const generateProjectCode = (name) => {
        if (!name) return '';
        const words = name.split(' ').filter(w => w.length > 0);
        const initials = words.map(w => w.charAt(0).toUpperCase()).join('');
        const year = new Date().getFullYear();
        return `${initials}-${year}`;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            const submitData = {
                ...formData,
                budget: formData.budget ? parseFloat(formData.budget) : null,
                spent: project?.spent || 0,
                progress: parseInt(formData.progress, 10)
            };
            await onSubmit(submitData);
            onClose();
        } catch (err) {
            console.error('Error saving project:', err);
            setError(err.message || 'Failed to save project. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));

        // Auto-generate code when name changes (only for new projects)
        if (name === 'name' && !project) {
            setFormData(prev => ({
                ...prev,
                [name]: value,
                code: generateProjectCode(value)
            }));
        }

        // Auto-update progress based on status
        if (name === 'status') {
            if (value === 'completed') {
                setFormData(prev => ({ ...prev, [name]: value, progress: 100 }));
            } else if (value === 'active' && formData.progress === 100) {
                setFormData(prev => ({ ...prev, [name]: value, progress: 0 }));
            }
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-[60] flex items-center justify-center p-4">
            <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between z-10">
                    <div>
                        <h2 className="text-xl font-bold text-gray-900">
                            {project ? 'Edit Project' : 'Create New Project'}
                        </h2>
                        <p className="text-sm text-gray-500 mt-0.5">
                            {project ? 'Update project details' : 'Add a new construction project'}
                        </p>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-gray-600 transition-colors p-1"
                    >
                        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {error}
                        </div>
                    )}

                    {/* Project Name & Code */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Project Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                placeholder="e.g., Residential Complex - Tower A"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Project Code <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="code"
                                value={formData.code}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all bg-gray-50"
                                placeholder="Auto-generated"
                            />
                            <p className="text-xs text-gray-500 mt-1">Unique identifier for this project</p>
                        </div>
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Location <span className="text-red-500">*</span>
                        </label>
                        <LocationAutocomplete
                            value={formData.location}
                            onChange={(value) => setFormData(prev => ({ ...prev, location: value }))}
                            onSelect={(locationData) => {
                                setFormData(prev => ({
                                    ...prev,
                                    location: locationData.location,
                                    location_lat: locationData.lat,
                                    location_lng: locationData.lng
                                }));
                            }}
                            placeholder="Search for a location (e.g., Mumbai, Bangalore)"
                            required={true}
                        />
                        {formData.location_lat && formData.location_lng && (
                            <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                                Coordinates captured for map integration
                            </p>
                        )}
                    </div>

                    {/* Client & Status */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Client Name <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="text"
                                name="client"
                                value={formData.client}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                placeholder="Client company name"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Status
                            </label>
                            <select
                                name="status"
                                value={formData.status}
                                onChange={handleChange}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            >
                                <option value="active">Active</option>
                                <option value="on-hold">On Hold</option>
                                <option value="completed">Completed</option>
                            </select>
                        </div>
                    </div>

                    {/* Site Engineer & Contractor */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Site Engineer <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <svg className="absolute left-3 top-3 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                                </svg>
                                <input
                                    type="text"
                                    name="site_engineer"
                                    value={formData.site_engineer}
                                    onChange={handleChange}
                                    required
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                    placeholder="Engineer name"
                                />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Contractor
                            </label>
                            <div className="relative">
                                <svg className="absolute left-3 top-3 w-5 h-5 text-gray-400 pointer-events-none" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                                </svg>
                                <select
                                    name="contractor_id"
                                    value={formData.contractor_id}
                                    onChange={(e) => {
                                        const contractorId = e.target.value;
                                        const selectedContractor = contractors.find(c => c.id === contractorId);
                                        setFormData(prev => ({
                                            ...prev,
                                            contractor_id: contractorId,
                                            contractor: selectedContractor?.company_name || ''
                                        }));
                                    }}
                                    className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all appearance-none bg-white"
                                >
                                    <option value="">Select Contractor</option>
                                    {contractors.map(contractor => (
                                        <option key={contractor.id} value={contractor.id}>
                                            {contractor.company_name} {contractor.rating_avg > 0 ? `(${contractor.rating_avg}/10)` : ''}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Start Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="start_date"
                                value={formData.start_date}
                                onChange={handleChange}
                                required
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Estimated End Date <span className="text-red-500">*</span>
                            </label>
                            <input
                                type="date"
                                name="estimated_end_date"
                                value={formData.estimated_end_date}
                                onChange={handleChange}
                                required
                                min={formData.start_date}
                                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                            />
                        </div>
                    </div>

                    {/* Budget */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                            Budget (₹) <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                            <span className="absolute left-3 top-2.5 text-gray-500 font-medium">₹</span>
                            <input
                                type="number"
                                name="budget"
                                value={formData.budget}
                                onChange={handleChange}
                                required
                                min="0"
                                step="1000"
                                className="w-full pl-8 pr-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
                                placeholder="Enter project budget"
                            />
                        </div>
                        {formData.budget && (
                            <p className="text-xs text-gray-500 mt-1">
                                Formatted: ₹{parseFloat(formData.budget).toLocaleString('en-IN')}
                            </p>
                        )}
                    </div>

                    {/* Progress Slider (only show for editing) */}
                    {project && (
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Progress: <span className="font-bold text-primary-600">{formData.progress}%</span>
                            </label>
                            <input
                                type="range"
                                name="progress"
                                value={formData.progress}
                                onChange={handleChange}
                                min="0"
                                max="100"
                                step="5"
                                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-primary-600"
                            />
                            <div className="flex justify-between text-xs text-gray-500 mt-1">
                                <span>0%</span>
                                <span>50%</span>
                                <span>100%</span>
                            </div>
                        </div>
                    )}

                    {/* Submit Buttons */}
                    <div className="pt-4 flex gap-3 border-t border-gray-100">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2.5 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={loading}
                            className="flex-1 px-4 py-2.5 bg-gradient-to-r from-primary-600 to-primary-700 text-white rounded-lg font-medium hover:from-primary-700 hover:to-primary-800 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-primary-500/25"
                        >
                            {loading ? (
                                <span className="flex items-center justify-center gap-2">
                                    <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                                    </svg>
                                    Saving...
                                </span>
                            ) : project ? 'Update Project' : 'Create Project'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ProjectFormModal;
