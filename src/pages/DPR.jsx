import React, { useState, useEffect } from 'react';
import { useAuth } from '../components/context/AuthContext';
import { useNetwork } from '../components/context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import { CameraIcon, LocationIcon, ClipboardIcon, CheckIcon } from '../components/ui/Icons';
import { geolocation } from '../utils/geolocation';
import { formatDate, formatTime, generateId } from '../utils/helpers';
import { api } from '../services/api';
// Fallback to mock data
import { mockProjects, mockDPRs } from '../data/mockData';

const DPR = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const isSiteWorker = user?.role === 'Site Worker';
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dprList, setDprList] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [usingMockData, setUsingMockData] = useState(false);

  const [formData, setFormData] = useState({
    projectId: '',
    date: new Date().toISOString().split('T')[0],
    workDescription: '',
    quantity: '',
    unit: '',
    laborCount: '',
    materials: '',
    weather: 'Sunny',
    remarks: '',
    photos: [],      // Preview URLs for display
    photoFiles: []   // Actual File objects for upload
  });

  useEffect(() => {
    loadData();
    getLocation();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [dprsData, projectsData] = await Promise.all([
        api.dprs.getAll(),
        api.projects.getAll()
      ]);

      setDprList(dprsData || []);
      setProjects(projectsData || []);
      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);
      setDprList(mockDPRs || []);
      setProjects(mockProjects);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async () => {
    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);
    } catch (err) {
      console.error('Error getting location:', err);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    const photoUrls = files.map(file => URL.createObjectURL(file));
    setFormData({
      ...formData,
      photos: [...formData.photos, ...photoUrls],
      photoFiles: [...formData.photoFiles, ...files]
    });
  };

  const removePhoto = (index) => {
    const newPhotos = formData.photos.filter((_, i) => i !== index);
    const newPhotoFiles = formData.photoFiles.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      photos: newPhotos,
      photoFiles: newPhotoFiles
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const selectedProject = projects.find(p => p.id === formData.projectId);
      const dprId = generateId();

      // Upload photos to Supabase Storage
      let uploadedPhotoUrls = [];
      if (formData.photoFiles.length > 0 && !usingMockData) {
        try {
          uploadedPhotoUrls = await api.storage.uploadMultipleDprPhotos(
            formData.photoFiles,
            dprId
          );
        } catch (uploadErr) {
          console.warn('Photo upload failed, using local URLs:', uploadErr);
          uploadedPhotoUrls = formData.photos; // Fallback to local URLs
        }
      } else {
        uploadedPhotoUrls = formData.photos;
      }

      const dprData = {
        project_id: formData.projectId,
        project_name: selectedProject?.name || '',
        date: formData.date,
        submitted_by: user.name,
        work_description: formData.workDescription,
        quantity: isSiteWorker ? '' : `${formData.quantity} ${formData.unit}`,
        labor_count: isSiteWorker ? 0 : (parseInt(formData.laborCount) || 0),
        materials: formData.materials ? formData.materials.split(',').map(m => m.trim()) : [],
        photos: uploadedPhotoUrls,
        weather: formData.weather,
        location: currentLocation ? {
          lat: currentLocation.latitude,
          lon: currentLocation.longitude
        } : null,
        remarks: formData.remarks,
        status: 'submitted'
      };

      if (usingMockData) {
        // Add to local state only
        const newDpr = {
          id: dprId,
          ...dprData,
          projectName: dprData.project_name,
          submittedBy: dprData.submitted_by,
          workDescription: dprData.work_description,
          laborCount: dprData.labor_count,
          submittedAt: new Date().toISOString(),
          synced: false
        };
        setDprList([newDpr, ...dprList]);
      } else {
        await api.dprs.create(dprData);
        await loadData();
      }

      // Reset form
      setFormData({
        projectId: '',
        date: new Date().toISOString().split('T')[0],
        workDescription: '',
        quantity: '',
        unit: '',
        laborCount: '',
        materials: '',
        weather: 'Sunny',
        remarks: '',
        photos: [],
        photoFiles: []
      });

      setIsModalOpen(false);
    } catch (err) {
      console.error('Error submitting DPR:', err);
      alert('Failed to submit DPR. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Helper to get property with snake_case or camelCase fallback
  const getProp = (obj, snakeCase, camelCase) => obj[snakeCase] ?? obj[camelCase];

  const projectOptions = projects
    .filter(p => p.status === 'active')
    .map(p => ({ value: p.id, label: p.name }));

  const weatherOptions = [
    { value: 'Sunny', label: '☀️ Sunny' },
    { value: 'Cloudy', label: '☁️ Cloudy' },
    { value: 'Rainy', label: '🌧️ Rainy' },
    { value: 'Windy', label: '💨 Windy' }
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading DPR records...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Daily Progress Report</h1>
          <p className="text-gray-600 mt-1">Submit your daily work progress</p>
        </div>
        <div className="flex items-center gap-3">
          {usingMockData && (
            <Badge variant="warning">Demo Data</Badge>
          )}
          <Button
            onClick={() => setIsModalOpen(true)}
            variant="primary"
            icon={<ClipboardIcon className="w-5 h-5" />}
          >
            New DPR
          </Button>
        </div>
      </div>

      {/* DPR List */}
      <div className="space-y-4">
        {dprList.length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <ClipboardIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No DPR submitted yet</p>
                <Button
                  onClick={() => setIsModalOpen(true)}
                  variant="primary"
                  className="mt-4"
                >
                  Submit First DPR
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          dprList.map((dpr) => {
            const projectName = getProp(dpr, 'project_name', 'projectName');
            const submittedBy = getProp(dpr, 'submitted_by', 'submittedBy');
            const workDescription = getProp(dpr, 'work_description', 'workDescription');
            const laborCount = getProp(dpr, 'labor_count', 'laborCount');
            const submittedAt = getProp(dpr, 'created_at', 'submittedAt');

            return (
              <Card key={dpr.id} hover>
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{projectName}</h3>
                    <p className="text-sm text-gray-600 mt-1">{formatDate(dpr.date, 'date')}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={dpr.status === 'approved' ? 'success' : dpr.status === 'rejected' ? 'danger' : 'warning'}>
                      {dpr.status}
                    </Badge>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-sm text-gray-600">Work Description</p>
                    <p className="text-sm font-medium text-gray-900">{workDescription}</p>
                  </div>
                  {!isSiteWorker && (
                    <div>
                      <p className="text-sm text-gray-600">Quantity</p>
                      <p className="text-sm font-medium text-gray-900">{dpr.quantity}</p>
                    </div>
                  )}
                  {!isSiteWorker && (
                    <div>
                      <p className="text-sm text-gray-600">Labor Count</p>
                      <p className="text-sm font-medium text-gray-900">{laborCount} workers</p>
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-gray-600">Weather</p>
                    <p className="text-sm font-medium text-gray-900">{dpr.weather}</p>
                  </div>
                </div>

                {dpr.materials && (Array.isArray(dpr.materials) ? dpr.materials.length > 0 : dpr.materials) && (
                  <div className="mb-3">
                    <p className="text-sm text-gray-600">Materials Used</p>
                    <p className="text-sm text-gray-900">
                      {Array.isArray(dpr.materials) ? dpr.materials.join(', ') : dpr.materials}
                    </p>
                  </div>
                )}

                {dpr.photos && dpr.photos.length > 0 && (
                  <div className="flex gap-2 mb-3">
                    {dpr.photos.slice(0, 3).map((photo, index) => (
                      <div key={index} className="w-20 h-20 bg-gray-200 rounded-lg overflow-hidden">
                        <img src={photo} alt={`Photo ${index + 1}`} className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {dpr.photos.length > 3 && (
                      <div className="w-20 h-20 bg-gray-100 rounded-lg flex items-center justify-center">
                        <span className="text-sm text-gray-600">+{dpr.photos.length - 3}</span>
                      </div>
                    )}
                  </div>
                )}

                {dpr.location && (
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <LocationIcon className="w-4 h-4" />
                    <span>
                      {dpr.location.lat?.toFixed(6)}, {dpr.location.lon?.toFixed(6)}
                    </span>
                  </div>
                )}

                <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
                  Submitted by {submittedBy} • {formatTime(submittedAt)}
                </div>
              </Card>
            );
          })
        )}
      </div>

      {/* Submit DPR Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Submit Daily Progress Report"
        size="lg"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select
            label="Project"
            name="projectId"
            value={formData.projectId}
            onChange={handleChange}
            options={projectOptions}
            required
            placeholder="Select project"
          />

          <Input
            label="Date"
            type="date"
            name="date"
            value={formData.date}
            onChange={handleChange}
            required
          />

          <Textarea
            label="Work Description"
            name="workDescription"
            value={formData.workDescription}
            onChange={handleChange}
            placeholder="Describe the work completed today..."
            required
            rows={3}
          />

          {!isSiteWorker && (
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Quantity"
                type="text"
                name="quantity"
                value={formData.quantity}
                onChange={handleChange}
                placeholder="e.g., 150"
                required
              />
              <Input
                label="Unit"
                type="text"
                name="unit"
                value={formData.unit}
                onChange={handleChange}
                placeholder="e.g., cubic meters"
                required
              />
            </div>
          )}

          {!isSiteWorker && (
            <Input
              label="Labor Count"
              type="number"
              name="laborCount"
              value={formData.laborCount}
              onChange={handleChange}
              placeholder="Number of workers"
              required
            />
          )}

          <Textarea
            label="Materials Used"
            name="materials"
            value={formData.materials}
            onChange={handleChange}
            placeholder="List materials used (e.g., Cement - 50 bags, Steel - 2 tons)"
            rows={2}
          />

          <Select
            label="Weather Conditions"
            name="weather"
            value={formData.weather}
            onChange={handleChange}
            options={weatherOptions}
          />

          <Textarea
            label="Remarks"
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder="Any additional notes or observations..."
            rows={2}
          />

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Photos
            </label>
            <div className="space-y-3">
              {formData.photos.length > 0 && (
                <div className="grid grid-cols-3 gap-2">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="relative">
                      <img
                        src={photo}
                        alt={`Preview ${index + 1}`}
                        className="w-full h-24 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removePhoto(index)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                      >
                        ×
                      </button>
                    </div>
                  ))}
                </div>
              )}
              <label className="flex items-center justify-center gap-2 px-4 py-3 border-2 border-dashed border-gray-300 rounded-lg cursor-pointer hover:border-primary-500 hover:bg-primary-50 transition-colors">
                <CameraIcon className="w-5 h-5 text-gray-600" />
                <span className="text-sm text-gray-600">Add Photos</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={handlePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* GPS Location Display */}
          {currentLocation && (
            <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
              <div className="flex items-start gap-2">
                <LocationIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                <div className="text-sm">
                  <p className="font-medium text-blue-900">GPS Location Attached</p>
                  <p className="text-blue-700">
                    {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={() => setIsModalOpen(false)}
              variant="secondary"
              fullWidth
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={submitting}
              icon={<CheckIcon className="w-5 h-5" />}
            >
              {submitting ? 'Submitting...' : 'Submit DPR'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DPR;
