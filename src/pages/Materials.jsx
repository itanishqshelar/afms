import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/context/AuthContext';
import { useNetwork } from '../components/context/NetworkContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Input, Select, Textarea } from '../components/ui/Input';
import Button from '../components/ui/Button';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Modal from '../components/ui/Modal';
import { BoxIcon, PlusIcon, CheckIcon, XIcon, AlertIcon, WarehouseIcon } from '../components/ui/Icons';
import { formatDate, formatCurrency, generateId } from '../utils/helpers';
import { api } from '../services/api';
import { supabase } from '../lib/supabaseClient';
// Fallback to mock data
import { mockProjects, mockMaterialRequests, mockInvoices } from '../data/mockData';

const Materials = () => {
  const { user } = useAuth();
  const { isOnline } = useNetwork();
  const navigate = useNavigate();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [materialRequests, setMaterialRequests] = useState([]);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState('all');
  const [usingMockData, setUsingMockData] = useState(false);

  const [formData, setFormData] = useState({
    projectId: '',
    requiredBy: '',
    remarks: '',
    items: [{ name: '', quantity: '', unit: '', rate: '', urgency: 'medium' }]
  });
  const [editingRequest, setEditingRequest] = useState(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [materialsData, projectsData] = await Promise.all([
        api.materials.getAll(),
        api.projects.getAll()
      ]);

      setMaterialRequests(materialsData || []);
      setProjects(projectsData || []);
      setUsingMockData(false);
    } catch (err) {
      console.warn('Failed to fetch from Supabase, using mock data:', err);
      setMaterialRequests(mockMaterialRequests);
      setProjects(mockProjects);
      setUsingMockData(true);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...formData.items];
    newItems[index][field] = value;
    setFormData({
      ...formData,
      items: newItems
    });
  };

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { name: '', quantity: '', unit: '', rate: '', urgency: 'medium' }]
    });
  };

  const removeItem = (index) => {
    if (formData.items.length > 1) {
      const newItems = formData.items.filter((_, i) => i !== index);
      setFormData({
        ...formData,
        items: newItems
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      const selectedProject = projects.find(p => p.id === formData.projectId);

      // Calculate estimated cost dynamically using quantity × rate
      const estimatedCost = formData.items.reduce((sum, item) => {
        const quantity = parseFloat(item.quantity) || 0;
        const rate = parseFloat(item.rate) || 0;
        return sum + (quantity * rate);
      }, 0);

      const requestData = {
        project_id: formData.projectId,
        project_name: selectedProject?.name || '',
        requested_by: user.name,
        request_date: new Date().toISOString().split('T')[0],
        items: formData.items.map(item => ({
          ...item,
          rate: parseFloat(item.rate) || 0,
          quantity: parseFloat(item.quantity) || 0
        })),
        estimated_cost: estimatedCost,
        required_by: formData.requiredBy,
        status: editingRequest ? editingRequest.status : 'pending',
        remarks: formData.remarks
      };

      if (editingRequest) {
        // Update existing request
        if (usingMockData) {
          setMaterialRequests(prevRequests =>
            prevRequests.map(r =>
              r.id === editingRequest.id
                ? { ...r, ...requestData, projectName: requestData.project_name, estimatedCost: requestData.estimated_cost, requiredBy: requestData.required_by }
                : r
            )
          );
        } else {
          // Update in Supabase - need to add update method
          const { error } = await api.materials.update?.(editingRequest.id, requestData) ||
            await supabase.from('material_requests').update(requestData).eq('id', editingRequest.id);
          if (error) throw error;
          await loadData();
        }
      } else {
        // Create new request
        if (usingMockData) {
          const newRequest = {
            id: generateId(),
            ...requestData,
            projectName: requestData.project_name,
            requestedBy: requestData.requested_by,
            requestDate: requestData.request_date,
            estimatedCost: requestData.estimated_cost,
            requiredBy: requestData.required_by
          };
          setMaterialRequests([newRequest, ...materialRequests]);
        } else {
          await api.materials.create(requestData);
          await loadData();
        }
      }

      // Reset form
      setFormData({
        projectId: '',
        requiredBy: '',
        remarks: '',
        items: [{ name: '', quantity: '', unit: '', rate: '', urgency: 'medium' }]
      });
      setEditingRequest(null);
      setIsModalOpen(false);
    } catch (err) {
      console.error('Error submitting material request:', err);
      alert('Failed to submit request. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApproval = async (requestId, status, remarks = '') => {
    try {
      console.log('handleApproval called:', { requestId, status, usingMockData });

      if (status === 'approved') {
        const request = materialRequests.find(r => r.id === requestId);
        if (request) {
          // Calculate Invoice Details
          const items = request.items || [];
          const subtotal = items.reduce((sum, item) => {
            // Assuming a default rate if not provided, or extracting from estimated cost
            // For now using a mock rate of 1000 as used in estimation if no rate exists
            const rate = item.rate || 1000;
            return sum + (parseFloat(item.quantity) || 0) * rate;
          }, 0);

          const gstRate = 0.18;
          const gstAmount = subtotal * gstRate;
          const totalAmount = subtotal + gstAmount;

          const invoiceData = {
            invoice_number: `INV-${Date.now()}`,
            project_id: request.project_id || request.projectId,
            project_name: request.project_name || request.projectName,
            client_name: 'Client Name (Auto)', // In a real app, fetch from project details
            issue_date: new Date().toISOString().split('T')[0],
            due_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 30 days due
            items: items.map(item => ({
              description: item.name,
              quantity: item.quantity,
              unit: item.unit,
              rate: item.rate || 1000,
              amount: (parseFloat(item.quantity) || 0) * (item.rate || 1000)
            })),
            subtotal: subtotal,
            gst: gstAmount,
            total: totalAmount,
            status: 'pending',
            created_at: new Date().toISOString()
          };

          if (usingMockData) {
            console.log('Generating mock invoice:', invoiceData);
            // In a real mock scenario we'd push to mockInvoices, but here we just log or simulated it.
            // If we had access to setInvoices from a context or similar, we'd update it. 
            // For this local component state, we can't update Invoices page state directly without a global store.
            // However, for the purpose of the demo flow, we'll assume the API call handled it or we alert.
            alert('Mock Invoice Generated: ' + invoiceData.invoice_number);
          } else {
            await api.invoices.create(invoiceData);
          }
        }
      }

      if (usingMockData) {
        // Update local state only - using functional update to avoid stale closure
        setMaterialRequests(prevRequests =>
          prevRequests.map(r =>
            r.id === requestId
              ? {
                ...r,
                status,
                approvedBy: user.name,
                approved_by: user.name,
                approvalDate: new Date().toISOString(),
                approval_date: new Date().toISOString()
              }
              : r
          )
        );
      } else {
        await api.materials.updateStatus(requestId, status, user.name);
        await loadData();
      }
    } catch (err) {
      console.error('Error updating request:', err);
      alert('Failed to update request. Please try again.');
    }
  };

  const handleEdit = (request) => {
    const projectId = request.project_id || request.projectId;
    const requiredBy = request.required_by || request.requiredBy;
    const items = (request.items || []).map(item => ({
      name: item.name || '',
      quantity: item.quantity?.toString() || '',
      unit: item.unit || '',
      rate: item.rate?.toString() || '',
      urgency: item.urgency || 'medium'
    }));

    setFormData({
      projectId: projectId || '',
      requiredBy: requiredBy || '',
      remarks: request.remarks || '',
      items: items.length > 0 ? items : [{ name: '', quantity: '', unit: '', rate: '', urgency: 'medium' }]
    });
    setEditingRequest(request);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormData({
      projectId: '',
      requiredBy: '',
      remarks: '',
      items: [{ name: '', quantity: '', unit: '', rate: '', urgency: 'medium' }]
    });
    setEditingRequest(null);
    setIsModalOpen(false);
  };

  // Helper to get property with snake_case or camelCase fallback
  const getProp = (obj, snakeCase, camelCase) => obj[snakeCase] ?? obj[camelCase];

  const projectOptions = projects
    .filter(p => p.status === 'active')
    .map(p => ({ value: p.id, label: p.name }));

  const urgencyOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const filteredRequests = filterStatus === 'all'
    ? materialRequests
    : materialRequests.filter(r => r.status === filterStatus);

  const canApprove = user?.role === 'Project Manager' || user?.role === 'Accounts';

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <Loader className="mx-auto mb-4" />
          <p className="text-gray-600">Loading material requests...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Material Requests</h1>
          <p className="text-gray-600 mt-1">Manage material procurement requests</p>
        </div>
        <div className="flex items-center gap-3">
          {usingMockData && (
            <Badge variant="warning">Demo Data</Badge>
          )}
          <Button
            onClick={() => navigate('/inventory')}
            variant="secondary"
            icon={<WarehouseIcon className="w-5 h-5" />}
          >
            Current Inventory
          </Button>
          {(user?.role === 'Site Engineer' || user?.role === 'Project Manager') && (
            <Button
              onClick={() => setIsModalOpen(true)}
              variant="primary"
              icon={<PlusIcon className="w-5 h-5" />}
            >
              New Request
            </Button>
          )}
        </div>
      </div>

      {/* Filter Tabs */}
      <Card>
        <div className="flex gap-2 overflow-x-auto">
          {['all', 'pending', 'approved', 'rejected'].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors whitespace-nowrap ${filterStatus === status
                ? 'bg-primary-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      {/* Material Requests List */}
      <div className="space-y-4">
        {filteredRequests.length === 0 ? (
          <Card>
            <CardContent>
              <div className="text-center py-12">
                <BoxIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No material requests found</p>
              </div>
            </CardContent>
          </Card>
        ) : (
          filteredRequests.map((request) => {
            const projectName = getProp(request, 'project_name', 'projectName');
            const requestedBy = getProp(request, 'requested_by', 'requestedBy');
            const requestDate = getProp(request, 'request_date', 'requestDate');
            const estimatedCost = getProp(request, 'estimated_cost', 'estimatedCost');
            const requiredBy = getProp(request, 'required_by', 'requiredBy');
            const approvedBy = getProp(request, 'approved_by', 'approvedBy');

            return (
              <Card key={request.id} hover>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900">{projectName}</h3>
                    <p className="text-sm text-gray-600 mt-1">
                      Requested by {requestedBy} • {formatDate(requestDate, 'date')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={request.status} />
                  </div>
                </div>

                {/* Items Table */}
                <div className="overflow-x-auto mb-4">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Item</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Quantity</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Unit</th>
                        <th className="text-right py-2 px-3 font-medium text-gray-700">Rate (₹)</th>
                        <th className="text-right py-2 px-3 font-medium text-gray-700">Amount (₹)</th>
                        <th className="text-left py-2 px-3 font-medium text-gray-700">Urgency</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(request.items || []).map((item, index) => (
                        <tr key={index} className="border-t border-gray-100">
                          <td className="py-2 px-3 text-gray-900">{item.name}</td>
                          <td className="py-2 px-3 text-gray-900">{item.quantity}</td>
                          <td className="py-2 px-3 text-gray-600">{item.unit}</td>
                          <td className="py-2 px-3 text-right text-gray-900">
                            {formatCurrency(item.rate || 0)}
                          </td>
                          <td className="py-2 px-3 text-right font-medium text-gray-900">
                            {formatCurrency((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0))}
                          </td>
                          <td className="py-2 px-3">
                            <Badge variant={
                              item.urgency === 'high' ? 'danger' :
                                item.urgency === 'medium' ? 'warning' : 'default'
                            }>
                              {item.urgency}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-gray-600">Estimated Cost</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {formatCurrency(estimatedCost)}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Required By</p>
                    <p className="text-sm font-medium text-gray-900">{formatDate(requiredBy, 'date')}</p>
                  </div>
                  {approvedBy && (
                    <div>
                      <p className="text-sm text-gray-600">Approved By</p>
                      <p className="text-sm font-medium text-gray-900">{approvedBy}</p>
                    </div>
                  )}
                </div>

                {request.remarks && (
                  <div className="mb-4">
                    <p className="text-sm text-gray-600">Remarks</p>
                    <p className="text-sm text-gray-900">{request.remarks}</p>
                  </div>
                )}

                {/* Action Buttons */}
                {request.status === 'pending' && (
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    {/* Edit Button - visible to the requester or managers */}
                    {(user?.name === requestedBy || user?.role === 'Project Manager' || user?.role === 'Site Engineer') && (
                      <Button
                        onClick={() => handleEdit(request)}
                        variant="secondary"
                        icon={<svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>}
                      >
                        Edit
                      </Button>
                    )}
                    {canApprove && (
                      <>
                        <Button
                          onClick={() => handleApproval(request.id, 'approved')}
                          variant="success"
                          icon={<CheckIcon className="w-4 h-4" />}
                        >
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleApproval(request.id, 'rejected', 'Rejected by ' + user.name)}
                          variant="danger"
                          icon={<XIcon className="w-4 h-4" />}
                        >
                          Reject
                        </Button>
                      </>
                    )}
                  </div>
                )}
              </Card>
            );
          })
        )}
      </div>

      {/* Create/Edit Material Request Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingRequest ? 'Edit Material Request' : 'New Material Request'}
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
            label="Required By Date"
            type="date"
            name="requiredBy"
            value={formData.requiredBy}
            onChange={handleChange}
            required
          />

          {/* Material Items */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material Items <span className="text-red-500">*</span>
            </label>
            <div className="space-y-3">
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <span className="text-sm font-medium text-gray-700">Item {index + 1}</span>
                    {formData.items.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeItem(index)}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Remove
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    <Input
                      placeholder="Item name"
                      value={item.name}
                      onChange={(e) => handleItemChange(index, 'name', e.target.value)}
                      required
                    />
                    <Input
                      placeholder="Quantity"
                      type="number"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                      required
                    />
                    <Input
                      placeholder="Unit (e.g., bags, tons)"
                      value={item.unit}
                      onChange={(e) => handleItemChange(index, 'unit', e.target.value)}
                      required
                    />
                    <Input
                      placeholder="Rate per unit (₹)"
                      type="number"
                      value={item.rate}
                      onChange={(e) => handleItemChange(index, 'rate', e.target.value)}
                      required
                    />
                    <div className="flex items-center text-sm text-gray-600 bg-gray-50 px-3 rounded-lg">
                      Amount: <span className="ml-1 font-semibold text-gray-900">
                        {formatCurrency((parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0))}
                      </span>
                    </div>
                    <Select
                      value={item.urgency}
                      onChange={(e) => handleItemChange(index, 'urgency', e.target.value)}
                      options={urgencyOptions}
                    />
                  </div>
                </div>
              ))}
            </div>
            <Button
              type="button"
              onClick={addItem}
              variant="outline"
              className="mt-3"
              icon={<PlusIcon className="w-4 h-4" />}
            >
              Add Another Item
            </Button>
          </div>

          <Textarea
            label="Remarks"
            name="remarks"
            value={formData.remarks}
            onChange={handleChange}
            placeholder="Additional notes or special requirements..."
            rows={3}
          />

          {/* Estimated Cost Preview */}
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4">
            <div className="flex justify-between items-center">
              <span className="text-sm font-medium text-primary-800">Estimated Total Cost</span>
              <span className="text-xl font-bold text-primary-900">
                {formatCurrency(formData.items.reduce((sum, item) => {
                  return sum + (parseFloat(item.quantity) || 0) * (parseFloat(item.rate) || 0);
                }, 0))}
              </span>
            </div>
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              type="button"
              onClick={handleCloseModal}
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
            >
              {submitting ? 'Saving...' : (editingRequest ? 'Update Request' : 'Submit Request')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default Materials;
