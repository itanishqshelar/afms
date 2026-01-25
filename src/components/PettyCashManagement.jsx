import React, { useState, useEffect } from 'react';
import { Card, CardTitle, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import Button from './ui/Button';
import {
    AlertIcon,
    CheckIcon,
    LocationIcon,
    BoxIcon
} from './ui/Icons';
import { formatDate, formatTime } from '../utils/helpers';
import pettyCashApi from '../services/pettyCashApi';

const PettyCashManagement = ({ projectId }) => {
    const [siteEngineers, setSiteEngineers] = useState([]);
    const [selectedEngineer, setSelectedEngineer] = useState(null);
    const [walletData, setWalletData] = useState(null);
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showAllocateModal, setShowAllocateModal] = useState(false);
    const [allocationAmount, setAllocationAmount] = useState('');
    const [allocationType, setAllocationType] = useState('add'); // 'add' or 'set'
    const [selectedExpense, setSelectedExpense] = useState(null);
    const [showExpenseDetailModal, setShowExpenseDetailModal] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);

    // Load site engineers
    useEffect(() => {
        loadSiteEngineers();
    }, []);

    // Load wallet and expenses when engineer is selected
    useEffect(() => {
        if (selectedEngineer) {
            loadEngineerData();
        }
    }, [selectedEngineer]);

    const loadSiteEngineers = async () => {
        try {
            setLoading(true);
            // This would be replaced with actual API call to get site engineers
            // For now, using mock data
            const engineers = [
                { id: '1', username: 'ganesh', name: 'Ganesh Sharma' },
                { id: '2', username: 'ramesh', name: 'Ramesh Kumar' },
                { id: '3', username: 'suresh', name: 'Suresh Patil' }
            ];
            setSiteEngineers(engineers);
        } catch (err) {
            console.error('Error loading site engineers:', err);
            setError('Failed to load site engineers');
        } finally {
            setLoading(false);
        }
    };

    const loadEngineerData = async () => {
        if (!selectedEngineer) return;

        try {
            setLoading(true);
            setError(null);

            // Load wallet balance
            const wallet = await pettyCashApi.getWalletBalance(selectedEngineer.username);
            setWalletData(wallet);

            // Load expenses
            const expensesList = await pettyCashApi.getExpenses(selectedEngineer.username, 50);
            setExpenses(expensesList);

            console.log('Loaded data for:', selectedEngineer.name, {
                balance: wallet.current_balance,
                expenses: expensesList.length
            });
        } catch (err) {
            console.error('Error loading engineer data:', err);
            setError('Failed to load engineer data');
        } finally {
            setLoading(false);
        }
    };

    const handleAllocateFunds = async () => {
        if (!selectedEngineer || !allocationAmount) return;

        const amount = parseFloat(allocationAmount);
        if (isNaN(amount) || amount <= 0) {
            setError('Please enter a valid amount');
            return;
        }

        try {
            setLoading(true);
            setError(null);

            // Calculate new balance
            let newBalance;
            if (allocationType === 'add') {
                newBalance = walletData.current_balance + amount;
            } else {
                newBalance = amount;
            }

            // Update wallet in Supabase
            await pettyCashApi.updateWalletBalance(selectedEngineer.username, newBalance);

            setSuccess(`Successfully ${allocationType === 'add' ? 'added' : 'set'} ₹${amount.toLocaleString()} for ${selectedEngineer.name}`);
            setShowAllocateModal(false);
            setAllocationAmount('');

            // Reload data
            await loadEngineerData();

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error allocating funds:', err);
            setError('Failed to allocate funds');
        } finally {
            setLoading(false);
        }
    };

    const viewExpenseDetails = (expense) => {
        setSelectedExpense(expense);
        setShowExpenseDetailModal(true);
    };

    const getCategoryIcon = (category) => {
        switch (category) {
            case 'materials':
                return <BoxIcon className="w-4 h-4" />;
            case 'labor':
                return <CheckIcon className="w-4 h-4" />;
            case 'transport':
                return <LocationIcon className="w-4 h-4" />;
            default:
                return <AlertIcon className="w-4 h-4" />;
        }
    };

    const getCategoryLabel = (category) => {
        const labels = {
            materials: 'Materials & Supplies',
            labor: 'Daily Labor',
            transport: 'Transportation',
            food: 'Worker Refreshments',
            tools: 'Small Tools',
            misc: 'Miscellaneous'
        };
        return labels[category] || category;
    };

    // State for clear history confirmation
    const [showClearHistoryModal, setShowClearHistoryModal] = useState(false);

    const handleClearExpenseHistory = async () => {
        if (!selectedEngineer) return;

        try {
            setLoading(true);
            setError(null);

            // Clear expense history
            const result = await pettyCashApi.clearExpenseHistory(selectedEngineer.username);

            setSuccess(`Successfully cleared ${result.deletedCount} expense(s) for ${selectedEngineer.name}`);
            setShowClearHistoryModal(false);

            // Reload data
            await loadEngineerData();

            // Clear success message after 3 seconds
            setTimeout(() => setSuccess(null), 3000);
        } catch (err) {
            console.error('Error clearing expense history:', err);
            setError('Failed to clear expense history');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="space-y-4">
            <Card className="border-l-4 border-l-purple-500">
                <CardTitle className="flex items-center gap-2">
                    <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                    Manage Petty Cash
                </CardTitle>
                <CardContent>
                    {/* Success/Error Messages */}
                    {success && (
                        <div className="bg-green-50 border border-green-200 text-green-600 px-4 py-3 rounded-lg mb-4 text-sm">
                            <div className="flex items-start gap-2">
                                <CheckIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p>{success}</p>
                            </div>
                        </div>
                    )}

                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                            <div className="flex items-start gap-2">
                                <AlertIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p>{error}</p>
                            </div>
                        </div>
                    )}

                    {/* Site Engineer Selection */}
                    <div className="mb-4">
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Select Site Engineer
                        </label>
                        <select
                            value={selectedEngineer?.username || ''}
                            onChange={(e) => {
                                const engineer = siteEngineers.find(eng => eng.username === e.target.value);
                                setSelectedEngineer(engineer);
                            }}
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                        >
                            <option value="">-- Select Site Engineer --</option>
                            {siteEngineers.map(engineer => (
                                <option key={engineer.username} value={engineer.username}>
                                    {engineer.name}
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Wallet Info */}
                    {selectedEngineer && walletData && (
                        <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-lg p-4 mb-4">
                            <div className="flex items-center justify-between mb-3">
                                <div>
                                    <p className="text-xs font-semibold text-purple-600 uppercase tracking-wider mb-1">
                                        Current Balance
                                    </p>
                                    <h3 className="text-3xl font-bold text-gray-900">
                                        ₹{walletData.current_balance?.toLocaleString() || '0'}
                                    </h3>
                                </div>
                                <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center">
                                    <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                                    </svg>
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-3 mb-3">
                                <div className="bg-white bg-opacity-60 rounded p-2">
                                    <p className="text-xs text-gray-600">Total Spent</p>
                                    <p className="text-lg font-semibold text-red-600">
                                        ₹{walletData.total_spent?.toLocaleString() || '0'}
                                    </p>
                                </div>
                                <div className="bg-white bg-opacity-60 rounded p-2">
                                    <p className="text-xs text-gray-600">Total Credited</p>
                                    <p className="text-lg font-semibold text-green-600">
                                        ₹{walletData.total_credited?.toLocaleString() || '0'}
                                    </p>
                                </div>
                            </div>

                            <Button
                                onClick={() => setShowAllocateModal(true)}
                                variant="primary"
                                className="w-full bg-purple-600 hover:bg-purple-700"
                            >
                                Allocate Funds
                            </Button>
                        </div>
                    )}

                    {/* Loading State */}
                    {loading && !walletData && (
                        <div className="text-center py-8">
                            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
                            <p className="text-gray-500 mt-2">Loading...</p>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Expenses List */}
            {selectedEngineer && expenses.length > 0 && (
                <Card>
                    <div className="flex items-center justify-between p-6 pb-0">
                        <CardTitle className="p-0">Expense History</CardTitle>
                        <Button
                            onClick={() => setShowClearHistoryModal(true)}
                            variant="danger"
                            size="sm"
                            className="text-xs"
                        >
                            <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            Clear History
                        </Button>
                    </div>
                    <CardContent>
                        <div className="space-y-3 mt-4">
                            {expenses.map((expense) => (
                                <div
                                    key={expense.id}
                                    className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 cursor-pointer transition-colors"
                                    onClick={() => viewExpenseDetails(expense)}
                                >
                                    <div className="flex items-start gap-3 flex-1">
                                        <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-red-100">
                                            {getCategoryIcon(expense.category)}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-medium text-gray-900 text-sm truncate">
                                                {expense.description}
                                            </p>
                                            <div className="flex items-center gap-2 mt-1 flex-wrap">
                                                <p className="text-xs text-gray-500">
                                                    {formatDate(expense.expense_date, 'datetime')} • {formatTime(expense.expense_date)}
                                                </p>
                                                {expense.location && (
                                                    <Badge variant="success" className="text-xs flex items-center gap-1">
                                                        <LocationIcon className="w-3 h-3" />
                                                        Geo-tagged
                                                    </Badge>
                                                )}
                                                {expense.photo_url && (
                                                    <Badge variant="info" className="text-xs flex items-center gap-1">
                                                        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                                        </svg>
                                                        Photo
                                                    </Badge>
                                                )}
                                            </div>
                                            <p className="text-xs text-gray-500 mt-1">
                                                {getCategoryLabel(expense.category)} • {expense.project_name || 'N/A'}
                                            </p>
                                        </div>
                                    </div>
                                    <div className="text-right ml-3">
                                        <p className="font-semibold text-red-600">
                                            -₹{parseFloat(expense.amount).toLocaleString()}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </CardContent>
                </Card>
            )}

            {selectedEngineer && expenses.length === 0 && !loading && (
                <Card>
                    <CardContent>
                        <p className="text-gray-500 text-center py-8">No expenses recorded yet</p>
                    </CardContent>
                </Card>
            )}

            {/* Allocate Funds Modal */}
            {showAllocateModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-gray-900">Allocate Funds</h3>
                                <button
                                    onClick={() => {
                                        setShowAllocateModal(false);
                                        setAllocationAmount('');
                                        setError(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-purple-50 border border-purple-200 px-4 py-3 rounded-lg">
                                    <p className="text-sm text-purple-900">
                                        <span className="font-semibold">Engineer:</span> {selectedEngineer?.name}
                                    </p>
                                    <p className="text-sm text-purple-900 mt-1">
                                        <span className="font-semibold">Current Balance:</span> ₹{walletData?.current_balance?.toLocaleString()}
                                    </p>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Allocation Type
                                    </label>
                                    <select
                                        value={allocationType}
                                        onChange={(e) => setAllocationType(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    >
                                        <option value="add">Add to Current Balance</option>
                                        <option value="set">Set New Balance</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        Amount (₹)
                                    </label>
                                    <input
                                        type="number"
                                        value={allocationAmount}
                                        onChange={(e) => setAllocationAmount(e.target.value)}
                                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="0.00"
                                        step="0.01"
                                        min="0.01"
                                    />
                                    {allocationAmount && (
                                        <p className="text-xs text-gray-500 mt-1">
                                            New balance will be: ₹
                                            {allocationType === 'add'
                                                ? (walletData.current_balance + parseFloat(allocationAmount || 0)).toLocaleString()
                                                : parseFloat(allocationAmount || 0).toLocaleString()}
                                        </p>
                                    )}
                                </div>

                                <div className="flex gap-3 mt-6">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => {
                                            setShowAllocateModal(false);
                                            setAllocationAmount('');
                                            setError(null);
                                        }}
                                        className="flex-1"
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="primary"
                                        onClick={handleAllocateFunds}
                                        className="flex-1 bg-purple-600 hover:bg-purple-700"
                                        disabled={loading || !allocationAmount}
                                    >
                                        {loading ? 'Processing...' : 'Confirm'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Expense Detail Modal */}
            {showExpenseDetailModal && selectedExpense && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-gray-900">Expense Details</h3>
                                <button
                                    onClick={() => {
                                        setShowExpenseDetailModal(false);
                                        setSelectedExpense(null);
                                    }}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-4">
                                {/* Photo */}
                                {selectedExpense.photo_url && (
                                    <div className="rounded-lg overflow-hidden border-2 border-gray-200">
                                        <img
                                            src={selectedExpense.photo_url}
                                            alt="Expense evidence"
                                            className="w-full h-auto object-contain max-h-96"
                                        />
                                    </div>
                                )}

                                {/* Details Grid */}
                                <div className="grid grid-cols-2 gap-4">
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-xs text-gray-600 mb-1">Amount</p>
                                        <p className="text-lg font-bold text-red-600">
                                            ₹{parseFloat(selectedExpense.amount).toLocaleString()}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-xs text-gray-600 mb-1">Category</p>
                                        <p className="text-sm font-semibold text-gray-900">
                                            {getCategoryLabel(selectedExpense.category)}
                                        </p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg col-span-2">
                                        <p className="text-xs text-gray-600 mb-1">Description</p>
                                        <p className="text-sm text-gray-900">{selectedExpense.description}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-xs text-gray-600 mb-1">Date & Time</p>
                                        <p className="text-sm text-gray-900">
                                            {formatDate(selectedExpense.expense_date, 'datetime')}
                                        </p>
                                        <p className="text-xs text-gray-500">{formatTime(selectedExpense.expense_date)}</p>
                                    </div>
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-xs text-gray-600 mb-1">Project</p>
                                        <p className="text-sm text-gray-900">{selectedExpense.project_name || 'N/A'}</p>
                                    </div>
                                </div>

                                {/* Location Info */}
                                {selectedExpense.location && (
                                    <div className="bg-green-50 border border-green-200 p-4 rounded-lg">
                                        <div className="flex items-start gap-2">
                                            <LocationIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                                            <div className="flex-1">
                                                <p className="font-semibold text-green-900 mb-1">GPS Location Verified</p>
                                                <p className="text-sm text-green-800">
                                                    Latitude: {selectedExpense.location.lat?.toFixed(6)}<br />
                                                    Longitude: {selectedExpense.location.lon?.toFixed(6)}
                                                </p>
                                                {selectedExpense.location.accuracy && (
                                                    <p className="text-xs text-green-700 mt-1">
                                                        Accuracy: ±{Math.round(selectedExpense.location.accuracy)}m
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                )}

                                <Button
                                    onClick={() => {
                                        setShowExpenseDetailModal(false);
                                        setSelectedExpense(null);
                                    }}
                                    variant="outline"
                                    className="w-full"
                                >
                                    Close
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Clear Expense History Confirmation Modal */}
            {showClearHistoryModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6">
                            <div className="flex items-center justify-between mb-6">
                                <h3 className="text-xl font-bold text-gray-900">Clear Expense History</h3>
                                <button
                                    onClick={() => setShowClearHistoryModal(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                    </svg>
                                </button>
                            </div>

                            <div className="space-y-4">
                                <div className="bg-red-50 border border-red-200 p-4 rounded-lg">
                                    <div className="flex items-start gap-2">
                                        <AlertIcon className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                                        <div>
                                            <p className="font-semibold text-red-900 mb-1">Warning: This action cannot be undone!</p>
                                            <p className="text-sm text-red-800">
                                                You are about to permanently delete all {expenses.length} expense record(s) for {selectedEngineer?.name}.
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-gray-50 border border-gray-200 p-4 rounded-lg">
                                    <p className="text-sm text-gray-900">
                                        <span className="font-semibold">Engineer:</span> {selectedEngineer?.name}
                                    </p>
                                    <p className="text-sm text-gray-900 mt-1">
                                        <span className="font-semibold">Total Expenses:</span> {expenses.length}
                                    </p>
                                    <p className="text-sm text-gray-900 mt-1">
                                        <span className="font-semibold">Total Amount:</span> ₹{expenses.reduce((sum, exp) => sum + parseFloat(exp.amount), 0).toLocaleString()}
                                    </p>
                                </div>

                                <p className="text-sm text-gray-600">
                                    Note: This will only delete the expense records. The wallet balance will remain unchanged.
                                </p>

                                <div className="flex gap-3 mt-6">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowClearHistoryModal(false)}
                                        className="flex-1"
                                        disabled={loading}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="danger"
                                        onClick={handleClearExpenseHistory}
                                        className="flex-1"
                                        disabled={loading}
                                    >
                                        {loading ? 'Clearing...' : 'Yes, Clear History'}
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PettyCashManagement;
