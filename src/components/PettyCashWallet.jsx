import React, { useState, useEffect, useRef } from 'react';
import { Card, CardTitle, CardContent } from './ui/Card';
import { Badge } from './ui/Badge';
import Button from './ui/Button';
import {
  AlertIcon,
  CheckIcon,
  LocationIcon,
  BoxIcon
} from './ui/Icons';
import { geolocation } from '../utils/geolocation';
import { formatDate, formatTime } from '../utils/helpers';
import pettyCashApi from '../services/pettyCashApi';

const PettyCashWallet = ({ user, assignedProject, workerInfo }) => {
  const [walletBalance, setWalletBalance] = useState(5000);
  const [transactions, setTransactions] = useState([]);
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '',
    amount: '',
    category: 'materials'
  });
  const [locationLoading, setLocationLoading] = useState(false);
  const [geofenceError, setGeofenceError] = useState('');
  const [currentLocation, setCurrentLocation] = useState(null);
  const [processingTransaction, setProcessingTransaction] = useState(false);

  // Photo capture states
  const [capturedPhoto, setCapturedPhoto] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const fileInputRef = useRef(null);

  // Supabase sync states
  const [loadingFromDB, setLoadingFromDB] = useState(true);
  const [syncError, setSyncError] = useState(null);

  const expenseCategories = [
    { value: 'materials', label: 'Materials & Supplies' },
    { value: 'labor', label: 'Daily Labor' },
    { value: 'transport', label: 'Transportation' },
    { value: 'food', label: 'Worker Refreshments' },
    { value: 'tools', label: 'Small Tools' },
    { value: 'misc', label: 'Miscellaneous' }
  ];

  // Load wallet and expenses from Supabase
  useEffect(() => {
    const loadWalletData = async () => {
      if (!user?.username) {
        setLoadingFromDB(false);
        return;
      }

      try {
        setLoadingFromDB(true);
        setSyncError(null);

        // Load wallet balance
        const walletData = await pettyCashApi.getWalletBalance(user.username);
        setWalletBalance(walletData.current_balance || 5000);

        // Load expenses
        const expensesData = await pettyCashApi.getExpenses(user.username, 20);

        // Convert expenses to transaction format
        const formattedTransactions = expensesData.map(exp => ({
          id: exp.id,
          date: exp.expense_date,
          description: exp.description,
          amount: parseFloat(exp.amount),
          type: 'debit',
          category: exp.category,
          location: exp.location,
          photoUrl: exp.photo_url,
          projectId: exp.project_id,
          projectName: exp.project_name,
          status: exp.status
        }));

        setTransactions(formattedTransactions);
        console.log('Loaded wallet data:', { balance: walletData.current_balance, expenses: expensesData.length });
      } catch (error) {
        console.error('Error loading wallet data:', error);
        setSyncError('Failed to load wallet data from database');
      } finally {
        setLoadingFromDB(false);
      }
    };

    loadWalletData();
  }, [user?.username]);

  // Photo capture functions
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' }
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setShowCamera(true);
      }
    } catch (error) {
      console.error('Error accessing camera:', error);
      setGeofenceError('Failed to access camera. Please check permissions.');
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = videoRef.current.srcObject.getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
    setShowCamera(false);
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(video, 0, 0);

      canvas.toBlob((blob) => {
        const file = new File([blob], `expense_${Date.now()}.jpg`, { type: 'image/jpeg' });
        setCapturedPhoto(file);
        setPhotoPreview(URL.createObjectURL(blob));
        stopCamera();
      }, 'image/jpeg', 0.8);
    }
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file) {
      setCapturedPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const removePhoto = () => {
    setCapturedPhoto(null);
    setPhotoPreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Verify geofence before allowing transaction
  const verifyGeofence = async () => {
    setLocationLoading(true);
    setGeofenceError('');

    try {
      const position = await geolocation.getCurrentPosition();
      setCurrentLocation(position);

      console.log('Petty Cash Geofence Check:', {
        user: user?.name,
        userPosition: { lat: position.latitude, lon: position.longitude },
        assignedProject: assignedProject?.name,
        projectId: workerInfo?.project_id,
        projectLocation: assignedProject ? {
          lat: assignedProject.latitude || assignedProject.location_lat,
          lon: assignedProject.longitude || assignedProject.location_lng
        } : null,
        geofenceRadius: assignedProject?.geofence_radius
      });

      // STRICT GEO-FENCING: Require assigned project with valid coordinates
      if (!workerInfo?.project_id || !assignedProject) {
        setGeofenceError('You must be assigned to a project to use petty cash.');
        setLocationLoading(false);
        return { success: false, position: null };
      }

      // Get project coordinates (support both naming conventions)
      const projectLat = assignedProject.latitude || assignedProject.location_lat;
      const projectLon = assignedProject.longitude || assignedProject.location_lng;

      if (!projectLat || !projectLon) {
        setGeofenceError('Your assigned project does not have a GPS location set. Please contact your Project Manager.');
        setLocationLoading(false);
        return { success: false, position: null };
      }

      // Check if within project geofence
      const geofenceRadius = assignedProject.geofence_radius || 100; // Default 100m
      const distance = geolocation.calculateDistance(
        position.latitude,
        position.longitude,
        projectLat,
        projectLon
      );

      console.log('Petty Cash Geo-fence check:', {
        userLat: position.latitude,
        userLon: position.longitude,
        projectLat,
        projectLon,
        distance: Math.round(distance),
        geofenceRadius,
        isWithin: distance <= geofenceRadius
      });

      if (distance > geofenceRadius) {
        setGeofenceError(
          `You are ${Math.round(distance)}m away from ${assignedProject.name}. ` +
          `You must be within ${geofenceRadius}m of the project site to make petty cash transactions.`
        );
        setLocationLoading(false);
        return { success: false, position: null };
      }

      setLocationLoading(false);
      return { success: true, position };
    } catch (err) {
      setGeofenceError(err.message || 'Failed to get your location. Please enable location access.');
      setLocationLoading(false);
      return { success: false, position: null };
    }
  };

  const handleExpenseSubmit = async (e) => {
    e.preventDefault();

    const amount = parseFloat(expenseForm.amount);

    // Validate amount
    if (!amount || amount <= 0) {
      setGeofenceError('Please enter a valid amount');
      return;
    }

    if (amount > walletBalance) {
      setGeofenceError(`Insufficient balance. Available: ₹${walletBalance.toLocaleString()}`);
      return;
    }

    // Validate photo
    if (!capturedPhoto) {
      setGeofenceError('Please capture or upload a photo of the expense');
      return;
    }

    // Verify geofence before processing
    setProcessingTransaction(true);

    try {
      const geofenceResult = await verifyGeofence();

      if (!geofenceResult.success || !geofenceResult.position) {
        setProcessingTransaction(false);
        return;
      }

      const verifiedLocation = geofenceResult.position;
      const transactionId = `txn-${Date.now()}`;

      // Get worker ID from workerInfo
      const workerId = workerInfo?.id || user?.id || null;

      // Prepare expense data for Supabase
      const expenseData = {
        workerId: workerId,
        workerName: user?.name || 'Unknown',
        workerUsername: user?.username || 'unknown',
        projectId: assignedProject?.id || null,
        projectName: assignedProject?.name || 'Unknown Project',
        description: expenseForm.description,
        amount: amount,
        category: expenseForm.category,
        location: {
          lat: verifiedLocation.latitude,
          lon: verifiedLocation.longitude,
          accuracy: verifiedLocation.accuracy
        },
        photo: capturedPhoto,
        transactionId: transactionId
      };

      console.log('Submitting expense to Supabase:', {
        username: user?.username,
        amount,
        category: expenseForm.category,
        hasPhoto: !!capturedPhoto
      });

      // Save to Supabase
      const savedExpense = await pettyCashApi.createExpense(expenseData);

      // Create transaction object for local state
      const newTransaction = {
        id: savedExpense.id,
        date: savedExpense.expense_date,
        description: savedExpense.description,
        amount: parseFloat(savedExpense.amount),
        type: 'debit',
        category: savedExpense.category,
        location: savedExpense.location,
        photoUrl: savedExpense.photo_url,
        projectId: savedExpense.project_id,
        projectName: savedExpense.project_name,
        status: savedExpense.status
      };

      // Update local state
      setTransactions([newTransaction, ...transactions]);
      setWalletBalance(prevBalance => prevBalance - amount);

      // Reset form and close modal
      setExpenseForm({
        description: '',
        amount: '',
        category: 'materials'
      });
      setCapturedPhoto(null);
      setPhotoPreview(null);
      setShowExpenseModal(false);
      setGeofenceError('');
      setCurrentLocation(null);
      setProcessingTransaction(false);

      console.log('Expense saved successfully:', savedExpense.id);

    } catch (error) {
      console.error('Error processing expense:', error);
      setGeofenceError(error.message || 'Failed to process expense. Please try again.');
      setProcessingTransaction(false);
    }
  };

  const getTotalSpent = () => {
    return transactions
      .filter(t => t.type === 'debit')
      .reduce((sum, t) => sum + t.amount, 0);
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

  return (
    <div className="space-y-4">
      {/* Wallet Balance Card */}
      <Card className="border-l-4 border-l-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
        <CardContent>
          <div className="py-4">
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs font-semibold text-green-600 uppercase tracking-wider mb-1">
                  Petty Cash Wallet
                </p>
                <h3 className="text-3xl font-bold text-gray-900">
                  ₹{walletBalance.toLocaleString()}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  Total Spent: ₹{getTotalSpent().toLocaleString()}
                </p>
              </div>
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
            </div>

            <Button
              onClick={() => setShowExpenseModal(true)}
              variant="success"
              className="w-full"
              disabled={walletBalance <= 0}
            >
              Record Expense
            </Button>

            <div className="mt-4 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <div className="flex items-start gap-2">
                <LocationIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-amber-800">
                  <p className="font-semibold mb-1">Geofence Protected</p>
                  <p>You must be within the project site area to spend petty cash. This ensures accountability and proper usage.</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Transactions */}
      <Card>
        <CardTitle>Recent Transactions</CardTitle>
        <CardContent>
          <div className="space-y-3 mt-4">
            {transactions.length === 0 ? (
              <p className="text-gray-500 text-center py-4 text-sm">No transactions yet</p>
            ) : (
              transactions.slice(0, 5).map((txn) => (
                <div key={txn.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${txn.type === 'credit' ? 'bg-green-100' : 'bg-red-100'
                      }`}>
                      {txn.category && getCategoryIcon(txn.category)}
                      {!txn.category && (txn.type === 'credit' ?
                        <CheckIcon className="w-4 h-4 text-green-600" /> :
                        <AlertIcon className="w-4 h-4 text-red-600" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 text-sm truncate">
                        {txn.description}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <p className="text-xs text-gray-500">
                          {formatDate(txn.date, 'datetime')} • {formatTime(txn.date)}
                        </p>
                        {txn.location && (
                          <Badge variant="success" className="text-xs flex items-center gap-1">
                            <LocationIcon className="w-3 h-3" />
                            Verified
                          </Badge>
                        )}
                      </div>
                      {txn.projectName && (
                        <p className="text-xs text-gray-500 mt-1">{txn.projectName}</p>
                      )}
                    </div>
                  </div>
                  <div className={`text-right ml-3 font-semibold ${txn.type === 'credit' ? 'text-green-600' : 'text-red-600'
                    }`}>
                    {txn.type === 'credit' ? '+' : '-'}₹{txn.amount.toLocaleString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-gray-900">Record Expense</h3>
                <button
                  onClick={() => {
                    stopCamera();
                    setCapturedPhoto(null);
                    setPhotoPreview(null);
                    setShowExpenseModal(false);
                    setGeofenceError('');
                    setCurrentLocation(null);
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {geofenceError && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg mb-4 text-sm">
                  <div className="flex items-start gap-2">
                    <AlertIcon className="w-5 h-5 flex-shrink-0 mt-0.5" />
                    <p>{geofenceError}</p>
                  </div>
                </div>
              )}

              {currentLocation && (
                <div className="bg-green-50 border border-green-200 px-4 py-3 rounded-lg mb-4 text-sm">
                  <div className="flex items-start gap-2">
                    <CheckIcon className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium text-green-900">Location Verified</p>
                      <p className="text-green-700 text-xs mt-1">
                        You are within the project geofence
                      </p>
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleExpenseSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category
                  </label>
                  <select
                    value={expenseForm.category}
                    onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    required
                  >
                    {expenseCategories.map(cat => (
                      <option key={cat.value} value={cat.value}>{cat.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={expenseForm.description}
                    onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    rows="3"
                    placeholder="e.g., Purchased cement bags for foundation work"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={expenseForm.amount}
                    onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                    placeholder="0.00"
                    step="0.01"
                    min="0.01"
                    max={walletBalance}
                    required
                  />
                  <p className="text-xs text-gray-500 mt-1">
                    Available balance: ₹{walletBalance.toLocaleString()}
                  </p>
                </div>

                {/* Photo Capture Section */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Expense Photo <span className="text-red-500">*</span>
                  </label>

                  {!photoPreview && !showCamera && (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={startCamera}
                          className="flex-1 flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          Take Photo
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 flex items-center justify-center gap-2"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          Upload Photo
                        </Button>
                      </div>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleFileSelect}
                        className="hidden"
                      />
                    </div>
                  )}

                  {showCamera && (
                    <div className="space-y-2">
                      <div className="relative bg-black rounded-lg overflow-hidden">
                        <video
                          ref={videoRef}
                          autoPlay
                          playsInline
                          className="w-full h-64 object-cover"
                        />
                      </div>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="primary"
                          onClick={capturePhoto}
                          className="flex-1"
                        >
                          Capture
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={stopCamera}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  )}

                  {photoPreview && (
                    <div className="space-y-2">
                      <div className="relative rounded-lg overflow-hidden border-2 border-green-500">
                        <img
                          src={photoPreview}
                          alt="Expense preview"
                          className="w-full h-64 object-cover"
                        />
                        <div className="absolute top-2 right-2">
                          <button
                            type="button"
                            onClick={removePhoto}
                            className="bg-red-500 text-white rounded-full p-2 hover:bg-red-600 shadow-lg"
                          >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-green-600">
                        <CheckIcon className="w-4 h-4" />
                        <span>Photo captured successfully</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="bg-blue-50 border border-blue-200 px-4 py-3 rounded-lg">
                  <div className="flex items-start gap-2">
                    <LocationIcon className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-blue-800">
                      <p className="font-semibold mb-1">Location will be verified</p>
                      <p>Your GPS location will be checked to ensure you are at the project site before processing this expense.</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      stopCamera();
                      setCapturedPhoto(null);
                      setPhotoPreview(null);
                      setShowExpenseModal(false);
                      setGeofenceError('');
                      setCurrentLocation(null);
                    }}
                    className="flex-1"
                    disabled={processingTransaction}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    className="flex-1"
                    disabled={locationLoading || processingTransaction}
                  >
                    {processingTransaction ? 'Processing...' :
                      locationLoading ? 'Verifying...' :
                        'Submit Expense'}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Hidden canvas for photo capture */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default PettyCashWallet;
