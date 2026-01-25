import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardTitle, CardContent } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { formatCurrency } from '../utils/helpers';

// Hardcoded flat inventory data for "Residential Complex - Tower A"
const PROJECT_INFO = {
    name: "Residential Complex - Tower A",
    code: "RC-A-2024",
    location: "Kurla East, Mumbai, Maharashtra",
    totalFloors: 25,
    baseRatePerSqFt: 12500,
    // Rate variations by floor
    floorPremium: {
        '1-5': 0,
        '6-10': 500,
        '11-15': 1000,
        '16-20': 1500,
        '21-25': 2000
    }
};

const FLAT_TYPES = [
    {
        id: 1,
        type: '1 BHK',
        carpetArea: 450,
        balconyArea: 45,
        totalArea: 495,
        bedrooms: 1,
        bathrooms: 1,
        units: [
            { unitNo: 'A-101', floor: 1, status: 'sold', clientName: 'Rajesh Sharma', salePrice: 5625000, bookingDate: '2024-03-15' },
            { unitNo: 'A-201', floor: 2, status: 'sold', clientName: 'Priya Mehta', salePrice: 5625000, bookingDate: '2024-04-02' },
            { unitNo: 'A-301', floor: 3, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-401', floor: 4, status: 'booked', clientName: 'Amit Patel', salePrice: 5625000, bookingDate: '2024-11-20' },
            { unitNo: 'A-501', floor: 5, status: 'available', clientName: null, salePrice: null, bookingDate: null },
        ]
    },
    {
        id: 2,
        type: '2 BHK',
        carpetArea: 750,
        balconyArea: 75,
        totalArea: 825,
        bedrooms: 2,
        bathrooms: 2,
        units: [
            { unitNo: 'A-102', floor: 1, status: 'sold', clientName: 'Suresh Kumar', salePrice: 9375000, bookingDate: '2024-02-10' },
            { unitNo: 'A-202', floor: 2, status: 'sold', clientName: 'Neha Gupta', salePrice: 9375000, bookingDate: '2024-02-28' },
            { unitNo: 'A-302', floor: 3, status: 'sold', clientName: 'Vikram Singh', salePrice: 9375000, bookingDate: '2024-05-12' },
            { unitNo: 'A-402', floor: 4, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-502', floor: 5, status: 'booked', clientName: 'Deepak Joshi', salePrice: 9375000, bookingDate: '2024-12-01' },
            { unitNo: 'A-602', floor: 6, status: 'sold', clientName: 'Rohit Verma', salePrice: 9750000, bookingDate: '2024-03-20' },
            { unitNo: 'A-702', floor: 7, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-802', floor: 8, status: 'sold', clientName: 'Kavita Desai', salePrice: 9750000, bookingDate: '2024-06-15' },
        ]
    },
    {
        id: 3,
        type: '3 BHK',
        carpetArea: 1100,
        balconyArea: 110,
        totalArea: 1210,
        bedrooms: 3,
        bathrooms: 3,
        units: [
            { unitNo: 'A-103', floor: 1, status: 'sold', clientName: 'Anil Kapoor', salePrice: 13750000, bookingDate: '2024-01-20' },
            { unitNo: 'A-203', floor: 2, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-303', floor: 3, status: 'sold', clientName: 'Meera Reddy', salePrice: 13750000, bookingDate: '2024-04-18' },
            { unitNo: 'A-403', floor: 4, status: 'booked', clientName: 'Prakash Shah', salePrice: 13750000, bookingDate: '2024-11-28' },
            { unitNo: 'A-503', floor: 5, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-603', floor: 6, status: 'sold', clientName: 'Sunita Rao', salePrice: 14250000, bookingDate: '2024-07-22' },
            { unitNo: 'A-703', floor: 7, status: 'sold', clientName: 'Ramesh Iyer', salePrice: 14250000, bookingDate: '2024-08-10' },
        ]
    },
    {
        id: 4,
        type: '3 BHK + Study',
        carpetArea: 1350,
        balconyArea: 135,
        totalArea: 1485,
        bedrooms: 3,
        bathrooms: 3,
        units: [
            { unitNo: 'A-2101', floor: 21, status: 'sold', clientName: 'Dr. Arun Mehta', salePrice: 21543750, bookingDate: '2024-02-05' },
            { unitNo: 'A-2201', floor: 22, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-2301', floor: 23, status: 'booked', clientName: 'Shreya Malhotra', salePrice: 21543750, bookingDate: '2024-12-10' },
            { unitNo: 'A-2401', floor: 24, status: 'available', clientName: null, salePrice: null, bookingDate: null },
            { unitNo: 'A-2501', floor: 25, status: 'sold', clientName: 'Vijay Sanghvi', salePrice: 21543750, bookingDate: '2024-09-14' },
        ]
    }
];

// Helper to get floor premium
const getFloorPremium = (floor) => {
    if (floor <= 5) return PROJECT_INFO.floorPremium['1-5'];
    if (floor <= 10) return PROJECT_INFO.floorPremium['6-10'];
    if (floor <= 15) return PROJECT_INFO.floorPremium['11-15'];
    if (floor <= 20) return PROJECT_INFO.floorPremium['16-20'];
    return PROJECT_INFO.floorPremium['21-25'];
};

// Calculate rate per sq ft for a floor
const getRatePerSqFt = (floor) => {
    return PROJECT_INFO.baseRatePerSqFt + getFloorPremium(floor);
};

const FlatInventory = () => {
    const navigate = useNavigate();
    const [selectedType, setSelectedType] = useState(null);
    const [filterStatus, setFilterStatus] = useState('all');

    // Calculate totals
    const totals = FLAT_TYPES.reduce((acc, type) => {
        const typeUnits = type.units;
        acc.totalUnits += typeUnits.length;
        acc.soldUnits += typeUnits.filter(u => u.status === 'sold').length;
        acc.bookedUnits += typeUnits.filter(u => u.status === 'booked').length;
        acc.availableUnits += typeUnits.filter(u => u.status === 'available').length;
        acc.totalRevenue += typeUnits.filter(u => u.status === 'sold').reduce((sum, u) => sum + (u.salePrice || 0), 0);
        acc.totalCarpetArea += typeUnits.reduce((sum, u) => sum + type.carpetArea, 0);
        return acc;
    }, { totalUnits: 0, soldUnits: 0, bookedUnits: 0, availableUnits: 0, totalRevenue: 0, totalCarpetArea: 0 });

    const getStatusBadge = (status) => {
        switch (status) {
            case 'sold':
                return <Badge variant="success">Sold</Badge>;
            case 'booked':
                return <Badge variant="warning">Booked</Badge>;
            case 'available':
                return <Badge variant="info">Available</Badge>;
            default:
                return <Badge>Unknown</Badge>;
        }
    };

    const filteredTypes = selectedType
        ? FLAT_TYPES.filter(t => t.id === selectedType)
        : FLAT_TYPES;

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => navigate('/projects')}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                            </svg>
                        </button>
                        <div>
                            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">{PROJECT_INFO.name}</h1>
                            <p className="text-gray-600 mt-1">Flat Inventory & Rate Analysis</p>
                        </div>
                    </div>
                </div>
                <div className="text-right">
                    <p className="text-sm text-gray-500">Base Rate</p>
                    <p className="text-2xl font-bold text-primary-600">₹{PROJECT_INFO.baseRatePerSqFt.toLocaleString('en-IN')}/sq.ft</p>
                </div>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-blue-700">{totals.totalUnits}</p>
                        <p className="text-sm text-blue-600">Total Units</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-green-700">{totals.soldUnits}</p>
                        <p className="text-sm text-green-600">Sold</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-amber-700">{totals.bookedUnits}</p>
                        <p className="text-sm text-amber-600">Booked</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200">
                    <CardContent className="p-4 text-center">
                        <p className="text-3xl font-bold text-cyan-700">{totals.availableUnits}</p>
                        <p className="text-sm text-cyan-600">Available</p>
                    </CardContent>
                </Card>
                <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                    <CardContent className="p-4 text-center">
                        <p className="text-2xl font-bold text-purple-700">{formatCurrency(totals.totalRevenue)}</p>
                        <p className="text-sm text-purple-600">Revenue</p>
                    </CardContent>
                </Card>
            </div>

            {/* Floor Premium Info */}
            <Card>
                <CardTitle>Floor Premium Structure</CardTitle>
                <CardContent className="mt-4">
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                        {Object.entries(PROJECT_INFO.floorPremium).map(([range, premium]) => (
                            <div key={range} className="text-center p-3 bg-gray-50 rounded-lg">
                                <p className="text-sm text-gray-600">Floor {range}</p>
                                <p className="text-lg font-semibold text-gray-900">
                                    {premium === 0 ? 'Base Rate' : `+₹${premium.toLocaleString('en-IN')}/sq.ft`}
                                </p>
                                <p className="text-xs text-gray-500">
                                    Total: ₹{(PROJECT_INFO.baseRatePerSqFt + premium).toLocaleString('en-IN')}/sq.ft
                                </p>
                            </div>
                        ))}
                    </div>
                </CardContent>
            </Card>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-2">
                <button
                    onClick={() => setSelectedType(null)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${selectedType === null
                            ? 'bg-primary-600 text-white'
                            : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                        }`}
                >
                    All Types
                </button>
                {FLAT_TYPES.map((type) => (
                    <button
                        key={type.id}
                        onClick={() => setSelectedType(type.id)}
                        className={`px-4 py-2 rounded-lg font-medium transition-colors ${selectedType === type.id
                                ? 'bg-primary-600 text-white'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                            }`}
                    >
                        {type.type}
                    </button>
                ))}
            </div>

            {/* Status Filter */}
            <div className="flex gap-2">
                {['all', 'available', 'booked', 'sold'].map((status) => (
                    <button
                        key={status}
                        onClick={() => setFilterStatus(status)}
                        className={`px-3 py-1.5 text-sm rounded-lg font-medium transition-colors ${filterStatus === status
                                ? 'bg-gray-900 text-white'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                    >
                        {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                    </button>
                ))}
            </div>

            {/* Flat Type Cards */}
            {filteredTypes.map((flatType) => {
                const filteredUnits = filterStatus === 'all'
                    ? flatType.units
                    : flatType.units.filter(u => u.status === filterStatus);

                const typeTotals = {
                    total: flatType.units.length,
                    sold: flatType.units.filter(u => u.status === 'sold').length,
                    booked: flatType.units.filter(u => u.status === 'booked').length,
                    available: flatType.units.filter(u => u.status === 'available').length,
                };

                return (
                    <Card key={flatType.id}>
                        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                            <div>
                                <h3 className="text-xl font-bold text-gray-900">{flatType.type}</h3>
                                <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                                    <span><strong>{flatType.bedrooms}</strong> Bedrooms</span>
                                    <span><strong>{flatType.bathrooms}</strong> Bathrooms</span>
                                </div>
                            </div>
                            <div className="flex items-center gap-4">
                                <div className="text-center px-4 py-2 bg-green-50 rounded-lg">
                                    <p className="text-sm text-green-600">Sold</p>
                                    <p className="text-lg font-bold text-green-700">{typeTotals.sold}/{typeTotals.total}</p>
                                </div>
                                <div className="text-center px-4 py-2 bg-amber-50 rounded-lg">
                                    <p className="text-sm text-amber-600">Booked</p>
                                    <p className="text-lg font-bold text-amber-700">{typeTotals.booked}</p>
                                </div>
                                <div className="text-center px-4 py-2 bg-blue-50 rounded-lg">
                                    <p className="text-sm text-blue-600">Available</p>
                                    <p className="text-lg font-bold text-blue-700">{typeTotals.available}</p>
                                </div>
                            </div>
                        </div>

                        {/* Area & Pricing Info */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg mb-4">
                            <div>
                                <p className="text-sm text-gray-500">Carpet Area</p>
                                <p className="text-lg font-semibold text-gray-900">{flatType.carpetArea} sq.ft</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Balcony Area</p>
                                <p className="text-lg font-semibold text-gray-900">{flatType.balconyArea} sq.ft</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Total Area</p>
                                <p className="text-lg font-semibold text-gray-900">{flatType.totalArea} sq.ft</p>
                            </div>
                            <div>
                                <p className="text-sm text-gray-500">Base Price (Floor 1-5)</p>
                                <p className="text-lg font-semibold text-primary-600">
                                    {formatCurrency(flatType.carpetArea * PROJECT_INFO.baseRatePerSqFt)}
                                </p>
                            </div>
                        </div>

                        {/* Units Table */}
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="bg-gray-100">
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Unit No</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Floor</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Rate/sq.ft</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Total Price</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Status</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Client Name</th>
                                        <th className="px-4 py-3 text-left font-semibold text-gray-700">Booking Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {filteredUnits.map((unit, index) => {
                                        const ratePerSqFt = getRatePerSqFt(unit.floor);
                                        const calculatedPrice = flatType.carpetArea * ratePerSqFt;

                                        return (
                                            <tr key={unit.unitNo} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                                                <td className="px-4 py-3 font-medium text-gray-900">{unit.unitNo}</td>
                                                <td className="px-4 py-3 text-gray-600">Floor {unit.floor}</td>
                                                <td className="px-4 py-3 text-gray-600">₹{ratePerSqFt.toLocaleString('en-IN')}</td>
                                                <td className="px-4 py-3 font-semibold text-gray-900">{formatCurrency(calculatedPrice)}</td>
                                                <td className="px-4 py-3">{getStatusBadge(unit.status)}</td>
                                                <td className="px-4 py-3 text-gray-600">{unit.clientName || '-'}</td>
                                                <td className="px-4 py-3 text-gray-600">
                                                    {unit.bookingDate ? new Date(unit.bookingDate).toLocaleDateString('en-IN') : '-'}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>

                            {filteredUnits.length === 0 && (
                                <div className="text-center py-8 text-gray-500">
                                    No units match the selected filter
                                </div>
                            )}
                        </div>
                    </Card>
                );
            })}

            {/* Inline Styles */}
            <style>{`
        table {
          border-collapse: collapse;
        }
        th, td {
          white-space: nowrap;
        }
      `}</style>
        </div>
    );
};

export default FlatInventory;
