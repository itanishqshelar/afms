import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNetwork } from '../context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import Modal from '../components/ui/Modal';
import { CameraIcon, LocationIcon, ClipboardIcon, CheckIcon } from '../components/ui/Icons';
import { geolocation } from '../utils/geolocation';
import { dbOperations, syncQueue } from '../utils/db';
import { formatDate, formatTime, generateId } from '../utils/helpers';
import { mockProjects } from '../data/mockData';

const DPR = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [dprList, setDprList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  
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
    photos: []
  });

  useEffect(() => {
    loadDPRList();
    getLocation();
  }, []);

  const loadDPRList = async () => {
    try {
      const records = await dbOperations.getAll('dpr');
      setDprList(records.reverse());
    } catch (err) {
      console.error('Error loading DPR list:', err);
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
      photos: [...formData.photos, ...photoUrls]
    });
  };

  const removePhoto = (index) => {
    const newPhotos = formData.photos.filter((_, i) => i !== index);
    setFormData({
      ...formData,
      photos: newPhotos
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const selectedProject = mockProjects.find(p => p.id === formData.projectId);
      
      const dprData = {
        ...formData,
        id: generateId(),
        projectName: selectedProject?.name || '',
        submittedBy: user.name,
        submittedById: user.id,
        submittedAt: new Date().toISOString(),
        location: currentLocation ? {
          lat: currentLocation.latitude,
          lon: currentLocation.longitude,
          accuracy: currentLocation.accuracy
        } : null,
        status: 'submitted',
        synced: isOnline
      };

      await dbOperations.add('dpr', dprData);
      
      if (!isOnline) {
        await syncQueue.add('dpr', dprData, 'create');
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
        photos: []
      });

      setIsModalOpen(false);
      loadDPRList();
    } catch (err) {
      console.error('Error submitting DPR:', err);
      alert('Failed to submit DPR. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const projectOptions = mockProjects
    .filter(p => p.status === 'active')
    .map(p => ({ value: p.id, label: p.name }));

  const weatherOptions = [
    { value: 'Sunny', label: '☀️ Sunny' },
    { value: 'Cloudy', label: '☁️ Cloudy' },
    { value: 'Rainy', label: '🌧️ Rainy' },
    { value: 'Windy', label: '💨 Windy' }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Daily Progress Report</h1>
          <p className="text-gray-600 mt-1">Submit your daily work progress</p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          variant="primary"
          icon={<ClipboardIcon className="w-5 h-5" />}
        >
          New DPR
        </Button>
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
          dprList.map((dpr) => (
            <Card key={dpr.id} hover>
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900">{dpr.projectName}</h3>
                  <p className="text-sm text-gray-600 mt-1">{formatDate(dpr.date, 'date')}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={dpr.status === 'approved' ? 'success' : dpr.status === 'rejected' ? 'danger' : 'warning'}>
                    {dpr.status}
                  </Badge>
                  {dpr.synced ? (
                    <Badge variant="success">Synced</Badge>
                  ) : (
                    <Badge variant="warning">Offline</Badge>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                <div>
                  <p className="text-sm text-gray-600">Work Description</p>
                  <p className="text-sm font-medium text-gray-900">{dpr.workDescription}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Quantity</p>
                  <p className="text-sm font-medium text-gray-900">{dpr.quantity} {dpr.unit}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Labor Count</p>
                  <p className="text-sm font-medium text-gray-900">{dpr.laborCount} workers</p>
                </div>
                <div>
                  <p className="text-sm text-gray-600">Weather</p>
                  <p className="text-sm font-medium text-gray-900">{dpr.weather}</p>
                </div>
              </div>

              {dpr.materials && (
                <div className="mb-3">
                  <p className="text-sm text-gray-600">Materials Used</p>
                  <p className="text-sm text-gray-900">{dpr.materials}</p>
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
                    {dpr.location.lat.toFixed(6)}, {dpr.location.lon.toFixed(6)}
                  </span>
                </div>
              )}

              <div className="mt-3 pt-3 border-t border-gray-200 text-xs text-gray-500">
                Submitted by {dpr.submittedBy} • {formatTime(dpr.submittedAt)}
              </div>
            </Card>
          ))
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

          <Input
            label="Labor Count"
            type="number"
            name="laborCount"
            value={formData.laborCount}
            onChange={handleChange}
            placeholder="Number of workers"
            required
          />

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
              disabled={loading}
              icon={<CheckIcon className="w-5 h-5" />}
            >
              {loading ? 'Submitting...' : 'Submit DPR'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default DPR;
