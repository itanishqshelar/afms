import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../components/context/AuthContext';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge, StatusBadge } from '../components/ui/Badge';
import { Loader } from '../components/ui/Loader';
import Button from '../components/ui/Button';
import { BoxIcon, ArrowLeftIcon } from '../components/ui/Icons';
import { formatDate } from '../utils/helpers';
import { api } from '../services/api';
import { mockMaterialRequests } from '../data/mockData';

const Inventory = () => {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [inventory, setInventory] = useState([]);
    const [loading, setLoading] = useState(true);
    const [usingMockData, setUsingMockData] = useState(false);

    useEffect(() => {
        loadInventory();
    }, []);

    const loadInventory = async () => {
        try {
            setLoading(true);
            const materialsData = await api.materials.getAll();

            // Filter only approved materials and aggregate by item name
            const approvedMaterials = (materialsData || []).filter(m => m.status === 'approved');
            const inventoryMap = new Map();

            approvedMaterials.forEach(request => {
                const items = request.items || [];
                items.forEach(item => {
                    const key = `${item.name}-${item.unit}`;
                    if (inventoryMap.has(key)) {
                        const existing = inventoryMap.get(key);
                        existing.quantity += parseFloat(item.quantity) || 0;
                        existing.requests.push({
                            projectName: request.project_name || request.projectName,
                            approvedBy: request.approved_by || request.approvedBy,
                            approvalDate: request.approval_date || request.approvalDate
                        });
                    } else {
                        inventoryMap.set(key, {
                            name: item.name,
                            unit: item.unit,
                            quantity: parseFloat(item.quantity) || 0,
                            urgency: item.urgency,
                            requests: [{
                                projectName: request.project_name || request.projectName,
                                approvedBy: request.approved_by || request.approvedBy,
                                approvalDate: request.approval_date || request.approvalDate
                            }]
                        });
                    }
                });
            });

            setInventory(Array.from(inventoryMap.values()));
            setUsingMockData(false);
        } catch (err) {
            console.warn('Failed to fetch from Supabase, using mock data:', err);

            // Use mock data fallback
            const approvedMaterials = mockMaterialRequests.filter(m => m.status === 'approved');
            const inventoryMap = new Map();

            approvedMaterials.forEach(request => {
                const items = request.items || [];
                items.forEach(item => {
                    const key = `${item.name}-${item.unit}`;
                    if (inventoryMap.has(key)) {
                        const existing = inventoryMap.get(key);
                        existing.quantity += parseFloat(item.quantity) || 0;
                        existing.requests.push({
                            projectName: request.projectName,
                            approvedBy: request.approvedBy,
                            approvalDate: request.approvalDate
                        });
                    } else {
                        inventoryMap.set(key, {
                            name: item.name,
                            unit: item.unit,
                            quantity: parseFloat(item.quantity) || 0,
                            urgency: item.urgency,
                            requests: [{
                                projectName: request.projectName,
                                approvedBy: request.approvedBy,
                                approvalDate: request.approvalDate
                            }]
                        });
                    }
                });
            });

            setInventory(Array.from(inventoryMap.values()));
            setUsingMockData(true);
        } finally {
            setLoading(false);
        }
    };

    const getTotalItems = () => inventory.length;
    const getTotalQuantity = () => inventory.reduce((sum, item) => sum + item.quantity, 0);

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center">
                    <Loader className="mx-auto mb-4" />
                    <p className="text-gray-600">Loading warehouse inventory...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-6">
            {/* Header with Back Button */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        onClick={() => navigate('/materials')}
                        variant="outline"
                        icon={<ArrowLeftIcon className="w-5 h-5" />}
                    >
                        Back to Materials
                    </Button>
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900">Warehouse Inventory</h1>
                        <p className="text-gray-600 mt-1">Current stock of approved materials</p>
                    </div>
                </div>
                {usingMockData && (
                    <Badge variant="warning">Demo Data</Badge>
                )}
            </div>

            {/* Warehouse Image Banner */}
            <div className="relative rounded-2xl overflow-hidden shadow-lg">
                <img
                    src="/warehouse.png"
                    alt="Warehouse"
                    className="w-full h-48 md:h-64 object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-r from-primary-900/80 to-primary-600/40 flex items-center">
                    <div className="px-6 md:px-10 text-white">
                        <h2 className="text-2xl md:text-4xl font-bold mb-2">Current Stock Overview</h2>
                        <p className="text-lg md:text-xl opacity-90">
                            {getTotalItems()} item types • {getTotalQuantity().toLocaleString()} total units
                        </p>
                    </div>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-blue-100 text-sm">Total Item Types</p>
                                <p className="text-3xl font-bold">{getTotalItems()}</p>
                            </div>
                            <BoxIcon className="w-12 h-12 text-blue-200" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-green-100 text-sm">Total Quantity</p>
                                <p className="text-3xl font-bold">{getTotalQuantity().toLocaleString()}</p>
                            </div>
                            <BoxIcon className="w-12 h-12 text-green-200" />
                        </div>
                    </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                    <CardContent>
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-purple-100 text-sm">Inventory Status</p>
                                <p className="text-3xl font-bold">Active</p>
                            </div>
                            <BoxIcon className="w-12 h-12 text-purple-200" />
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Inventory Table */}
            <Card>
                <CardTitle>Inventory Items</CardTitle>
                <CardContent>
                    {inventory.length === 0 ? (
                        <div className="text-center py-12">
                            <BoxIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                            <p className="text-gray-500">No approved materials in inventory</p>
                            <p className="text-sm text-gray-400 mt-2">
                                Materials will appear here once they are approved
                            </p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Material Name</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Quantity</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Unit</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Status</th>
                                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Projects</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {inventory.map((item, index) => (
                                        <tr key={index} className="hover:bg-gray-50 transition-colors">
                                            <td className="py-4 px-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-lg bg-primary-100 flex items-center justify-center">
                                                        <BoxIcon className="w-5 h-5 text-primary-600" />
                                                    </div>
                                                    <span className="font-medium text-gray-900">{item.name}</span>
                                                </div>
                                            </td>
                                            <td className="py-4 px-4">
                                                <span className="text-lg font-semibold text-gray-900">
                                                    {item.quantity.toLocaleString()}
                                                </span>
                                            </td>
                                            <td className="py-4 px-4 text-gray-600">{item.unit}</td>
                                            <td className="py-4 px-4">
                                                <Badge variant="success">In Stock</Badge>
                                            </td>
                                            <td className="py-4 px-4">
                                                <div className="flex flex-wrap gap-1">
                                                    {item.requests.slice(0, 2).map((req, i) => (
                                                        <Badge key={i} variant="default" className="text-xs">
                                                            {req.projectName}
                                                        </Badge>
                                                    ))}
                                                    {item.requests.length > 2 && (
                                                        <Badge variant="default" className="text-xs">
                                                            +{item.requests.length - 2} more
                                                        </Badge>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default Inventory;
