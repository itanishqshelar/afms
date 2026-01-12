import React, { useState } from 'react';
import { Card, CardHeader, CardTitle } from '../ui/Card';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { Badge } from '../ui/Badge';
import { Loader } from '../ui/Loader';

const MaterialAnomalyDetector = () => {
  const [formData, setFormData] = useState({
    material_issued: '',
    avg_daily_usage: '',
    work_completed: '',
    worker_count: '',
    material_balance: ''
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [errors, setErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: null }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.material_issued || parseFloat(formData.material_issued) <= 0) newErrors.material_issued = 'Must be a positive number';
    if (!formData.avg_daily_usage || parseFloat(formData.avg_daily_usage) <= 0) newErrors.avg_daily_usage = 'Must be a positive number';
    if (!formData.work_completed || formData.work_completed < 0 || formData.work_completed > 100) newErrors.work_completed = 'Must be between 0 and 100';
    if (!formData.worker_count || parseInt(formData.worker_count) <= 0) newErrors.worker_count = 'Must be positive';
    if (formData.material_balance < 0) newErrors.material_balance = 'Cannot be negative';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const detectMaterialAnomaly = async (data) => {
    const res = await fetch('http://localhost:8000/predict/material-anomaly', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    if (!res.ok) throw new Error('Detection failed');
    return await res.json();
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);
    setResult(null);

    try {
      const numericData = {
        material_issued: parseFloat(formData.material_issued),
        avg_daily_usage: parseFloat(formData.avg_daily_usage),
        work_completed: parseFloat(formData.work_completed),
        worker_count: parseInt(formData.worker_count),
        material_balance: parseFloat(formData.material_balance)
      };

      const detection = await detectMaterialAnomaly(numericData);
      setResult(detection);

    } catch (err) {
      console.error(err);
      setErrors({ submit: 'Detection failed' });
    } finally {
      setLoading(false);
    }
  };

  const analysis = result ? [
    `Usage efficiency is ${result.metrics?.usage_efficiency}%`,
    `Worker productivity is ${result.metrics?.worker_productivity}`,
    `Balance ratio is ${result.metrics?.balance_ratio}%`
  ] : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Material Usage Anomaly Detection</CardTitle>
        </CardHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Material Issued" name="material_issued" value={formData.material_issued} onChange={handleChange} />
            <Input label="Avg Daily Usage" name="avg_daily_usage" value={formData.avg_daily_usage} onChange={handleChange} />
            <Input label="Work Completed (%)" name="work_completed" value={formData.work_completed} onChange={handleChange} />
            <Input label="Worker Count" name="worker_count" value={formData.worker_count} onChange={handleChange} />
            <Input label="Material Balance" name="material_balance" value={formData.material_balance} onChange={handleChange} />
          </div>

          {errors.submit && <div className="text-red-600">{errors.submit}</div>}

          <Button type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Detect Anomalies'}
          </Button>
        </form>
      </Card>

      {loading && <Loader />}

      {result && !loading && (
        <Card>
          <CardHeader><CardTitle>Detection Results</CardTitle></CardHeader>

          <Badge variant={result.status === 'SUSPICIOUS' ? 'danger' : 'success'}>
            {result.status}
          </Badge>

          <p>Confidence: {result.confidence}%</p>
          {result.status === 'SUSPICIOUS' && <p>Anomaly Score: {result.anomaly_score}/10</p>}

          <h4 className="mt-3 font-semibold">Metrics</h4>
          <ul>
            <li>Usage Efficiency: {result.metrics?.usage_efficiency}%</li>
            <li>Worker Productivity: {result.metrics?.worker_productivity}</li>
            <li>Balance Ratio: {result.metrics?.balance_ratio}%</li>
          </ul>

          <h4 className="mt-3 font-semibold">Analysis</h4>
          <ul>
            {analysis.map((a, i) => <li key={i}>• {a}</li>)}
          </ul>
        </Card>
      )}
    </div>
  );
};

export default MaterialAnomalyDetector;
