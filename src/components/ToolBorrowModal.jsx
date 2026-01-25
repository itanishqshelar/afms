import React, { useState, useEffect, useRef } from 'react';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { QRScanner } from './ui/QRScanner';
import { CheckIcon, XIcon, ShieldCheckIcon } from './ui/Icons';
import { mockToolsAPI } from '../utils/mockApi';
import { supabase } from '../lib/supabaseClient';

/**
 * ToolBorrowModal Component
 * Engineer-managed tool checkout/return via QR scanning
 * Two-step process: 1) Scan Tool QR, 2) Scan Worker QR
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the modal is open
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Array} props.workers - List of workers for lookup
 * @param {Object} props.user - Current logged-in user (Site Engineer)
 * @param {Function} props.onSuccess - Callback when borrow/return is successful
 */
export function ToolBorrowModal({ 
  isOpen, 
  onClose, 
  workers = [],
  user,
  onSuccess
}) {
  const [mode, setMode] = useState('borrow'); // 'borrow' or 'return'
  const [scanType, setScanType] = useState(null); // 'tool' or 'worker'
  const scanTypeRef = useRef(null); // Ref to track scan type for callbacks
  const [isQRScannerOpen, setIsQRScannerOpen] = useState(false);
  
  // Scanned data
  const [scannedTool, setScannedTool] = useState(null);
  const [scannedWorker, setScannedWorker] = useState(null);
  const [currentBorrowing, setCurrentBorrowing] = useState(null);
  
  // Form data
  const [notes, setNotes] = useState('');
  const [conditionOnReturn, setConditionOnReturn] = useState('Good');
  
  // Track completed transactions
  const [checkoutComplete, setCheckoutComplete] = useState(false);
  
  // State
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [activeBorrowings, setActiveBorrowings] = useState([]);

  // Load active borrowings on mount
  useEffect(() => {
    if (isOpen) {
      loadActiveBorrowings();
    }
  }, [isOpen]);

  const loadActiveBorrowings = async () => {
    try {
      const result = await mockToolsAPI.getActiveBorrowings();
      if (result.success) {
        setActiveBorrowings(result.data);
      }
    } catch (err) {
      console.error('Error loading active borrowings:', err);
    }
  };

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setScannedTool(null);
      setScannedWorker(null);
      setCurrentBorrowing(null);
      setNotes('');
      setConditionOnReturn('Good');
      setError(null);
      setSuccess(null);
      setScanType(null);
      setCheckoutComplete(false);
    }
  }, [isOpen]);

  // Open scanner for specific type
  const openScanner = (type) => {
    setScanType(type);
    scanTypeRef.current = type; // Store in ref for callback
    setIsQRScannerOpen(true);
    setError(null);
  };

  // Handle QR scan result
  const handleQRScan = async (qrCode) => {
    const currentScanType = scanTypeRef.current; // Use ref value
    console.log('QR Scanned:', qrCode, 'scanType:', currentScanType);
    setIsQRScannerOpen(false);
    setError(null);
    setLoading(true);

    try {
      if (currentScanType === 'tool') {
        console.log('Processing as TOOL QR');
        // Scanning a tool QR code (TOOL-XXX-XXX format)
        const result = await mockToolsAPI.getByQRCode(qrCode);
        console.log('Tool lookup result:', result);
        
        if (!result.success || !result.data) {
          // Check if this might be a worker QR scanned by mistake
          if (qrCode.startsWith('WORKER-')) {
            setError('This is a Worker QR code. Please scan a Tool QR code first.');
          } else {
            setError(`Tool not found: ${qrCode}`);
          }
          return;
        }

        const tool = result.data;
        setScannedTool(tool);
        setScannedWorker(null); // Reset worker when new tool is scanned

        // If tool is borrowed, get current borrowing info
        if (tool.status === 'borrowed') {
          const borrowingResult = await mockToolsAPI.getCurrentBorrowing(tool.id);
          if (borrowingResult.success && borrowingResult.data) {
            setCurrentBorrowing(borrowingResult.data);
            setMode('return');
          }
        } else {
          setCurrentBorrowing(null);
          if (tool.status === 'available') {
            setMode('borrow');
          }
        }
      } else if (currentScanType === 'worker') {
        console.log('Processing as WORKER QR');
        // Scanning a worker QR code (WORKER-XXX format)
        if (!qrCode.startsWith('WORKER-')) {
          setError('This is not a Worker QR code. Worker QR codes start with "WORKER-"');
          return;
        }

        // Extract worker ID from QR code
        const workerIdFromQR = qrCode.replace('WORKER-', '');
        console.log('Looking for worker with ID:', workerIdFromQR);
        console.log('Available workers:', workers.map(w => ({ id: w.id, username: w.username, name: w.name })));
        
        // Find worker in the local list first
        let worker = workers.find(w => 
          w.id === workerIdFromQR || 
          w.username === workerIdFromQR
        );
        console.log('Found worker in local list:', worker);

        // If not found locally, try fetching from Supabase directly
        if (!worker) {
          console.log('Worker not in local list, fetching from Supabase...');
          try {
            const { data: workerData, error: workerError } = await supabase
              .from('workers')
              .select('*')
              .or(`id.eq.${workerIdFromQR},username.eq.${workerIdFromQR}`)
              .single();
            
            if (!workerError && workerData) {
              worker = workerData;
              console.log('Found worker in Supabase:', worker);
            }
          } catch (dbErr) {
            console.warn('Supabase worker lookup failed:', dbErr);
          }
        }

        if (!worker) {
          setError(`Worker not found. QR code: ${qrCode}`);
          return;
        }

        setScannedWorker(worker);
        setSuccess(`Worker verified: ${worker.name}`);
        
        // Clear success message after a moment
        setTimeout(() => setSuccess(null), 2000);
      }
    } catch (err) {
      setError('Failed to process QR code. Please try again.');
      console.error('QR scan error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle borrow action
  const handleBorrow = async () => {
    if (!scannedTool) {
      setError('Please scan a tool QR code first');
      return;
    }
    if (!scannedWorker) {
      setError('Please scan the worker\'s QR code');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await mockToolsAPI.borrowTool(
        scannedTool.id,
        scannedWorker.id,
        scannedWorker.name,
        notes,
        user?.name || 'Site Engineer'
      );

      if (result.success) {
        setSuccess(`✓ ${scannedTool.name} checked out to ${scannedWorker.name}`);
        setScannedTool({ ...scannedTool, status: 'borrowed' });
        setCheckoutComplete(true);
        loadActiveBorrowings();
        if (onSuccess) onSuccess();
        
        // Don't auto-clear - keep the success state visible
        // User can close modal or scan new tool
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to borrow tool. Please try again.');
      console.error('Borrow error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Handle return action
  const handleReturn = async () => {
    if (!scannedTool) return;

    setLoading(true);
    setError(null);

    try {
      const result = await mockToolsAPI.returnTool(
        scannedTool.id,
        conditionOnReturn,
        notes
      );

      if (result.success) {
        setSuccess(`✓ ${scannedTool.name} returned successfully`);
        setScannedTool({ ...scannedTool, status: 'available' });
        setCurrentBorrowing(null);
        setCheckoutComplete(true);
        loadActiveBorrowings();
        if (onSuccess) onSuccess();
        
        // Don't auto-clear - keep the success state visible
      } else {
        setError(result.message);
      }
    } catch (err) {
      setError('Failed to return tool. Please try again.');
      console.error('Return error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700';
      case 'borrowed': return 'bg-orange-100 text-orange-700';
      case 'maintenance': return 'bg-red-100 text-red-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  // Get category icon
  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Power Tool':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        );
      case 'Hand Tool':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
        );
      case 'Safety Equipment':
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
        );
      default:
        return (
          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        );
    }
  };

  // Check if ready to submit
  const canBorrow = scannedTool && scannedWorker && scannedTool.status === 'available';
  const canReturn = scannedTool && scannedTool.status === 'borrowed';

  return (
    <>
      <Modal
        isOpen={isOpen}
        onClose={onClose}
        title="Tool Checkout"
        size="lg"
      >
        <div className="space-y-6">
          {/* Mode Toggle */}
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setMode('borrow')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'borrow'
                  ? 'bg-white text-orange-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Borrow Tool
            </button>
            <button
              onClick={() => setMode('return')}
              className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                mode === 'return'
                  ? 'bg-white text-green-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Return Tool
            </button>
          </div>

          {/* Active Borrowings Count */}
          {activeBorrowings.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-3 flex items-center justify-between">
              <span className="text-sm text-orange-700">
                <strong>{activeBorrowings.length}</strong> tool(s) currently checked out
              </span>
              <span className="text-xs text-orange-500">
                {activeBorrowings.map(b => b.workerName).filter((v, i, a) => a.indexOf(v) === i).join(', ')}
              </span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
              <XIcon className="w-5 h-5 text-red-500 flex-shrink-0" />
              <p className="text-sm text-red-700">{error}</p>
            </div>
          )}

          {/* Success Message */}
          {success && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex items-center gap-3">
              <CheckIcon className="w-5 h-5 text-green-500 flex-shrink-0" />
              <p className="text-sm text-green-700">{success}</p>
            </div>
          )}

          {/* Two-Step Scanning Process */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Step 1: Scan Tool */}
            <div 
              className={`border-2 rounded-xl p-4 transition-all ${
                scannedTool 
                  ? 'border-green-300 bg-green-50' 
                  : 'border-dashed border-gray-300 bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-2 mb-3">
                <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                  scannedTool ? 'bg-green-500 text-white' : 'bg-gray-300 text-gray-600'
                }`}>
                  {scannedTool ? '✓' : '1'}
                </div>
                <span className="font-medium text-gray-900">Scan Tool QR</span>
              </div>

              {scannedTool ? (
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    scannedTool.status === 'available' ? 'bg-green-100 text-green-600' :
                    scannedTool.status === 'borrowed' ? 'bg-orange-100 text-orange-600' : 'bg-red-100 text-red-600'
                  }`}>
                    {getCategoryIcon(scannedTool.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{scannedTool.name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${getStatusColor(scannedTool.status)}`}>
                        {scannedTool.status}
                      </span>
                      <code className="text-xs text-gray-500">{scannedTool.qrCode}</code>
                    </div>
                  </div>
                  <button 
                    onClick={() => openScanner('tool')}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                  </button>
                </div>
              ) : (
                <Button
                  onClick={() => openScanner('tool')}
                  variant="outline"
                  className="w-full"
                  disabled={loading}
                >
                  <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                  </svg>
                  Scan Tool
                </Button>
              )}
            </div>

            {/* Step 2: Scan Worker (only for borrow mode) */}
            {mode === 'borrow' && (
              <div 
                className={`border-2 rounded-xl p-4 transition-all ${
                  scannedWorker 
                    ? 'border-green-300 bg-green-50' 
                    : scannedTool 
                      ? 'border-dashed border-orange-300 bg-orange-50' 
                      : 'border-dashed border-gray-200 bg-gray-50 opacity-60'
                }`}
              >
                <div className="flex items-center gap-2 mb-3">
                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                    scannedWorker ? 'bg-green-500 text-white' : 
                    scannedTool ? 'bg-orange-500 text-white' : 'bg-gray-200 text-gray-400'
                  }`}>
                    {scannedWorker ? '✓' : '2'}
                  </div>
                  <span className={`font-medium ${scannedTool ? 'text-gray-900' : 'text-gray-400'}`}>
                    Scan Worker QR
                  </span>
                </div>

                {scannedWorker ? (
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white font-bold">
                      {scannedWorker.name?.charAt(0).toUpperCase()}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-gray-900 truncate">{scannedWorker.name}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-green-100 text-green-700 rounded-full text-xs font-medium">
                          <ShieldCheckIcon className="w-3 h-3" />
                          Verified
                        </span>
                        <code className="text-xs text-gray-500">@{scannedWorker.username}</code>
                      </div>
                    </div>
                    <button 
                      onClick={() => openScanner('worker')}
                      className="text-gray-400 hover:text-gray-600"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <Button
                    onClick={() => openScanner('worker')}
                    variant={scannedTool ? 'primary' : 'outline'}
                    className="w-full"
                    disabled={!scannedTool || loading}
                  >
                    <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                    {scannedTool ? 'Scan Worker QR' : 'Scan tool first'}
                  </Button>
                )}
              </div>
            )}

            {/* Return Mode: Show current borrower */}
            {mode === 'return' && scannedTool && currentBorrowing && (
              <div className="border-2 border-orange-300 bg-orange-50 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-3">
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold bg-orange-500 text-white">
                    ↩
                  </div>
                  <span className="font-medium text-gray-900">Currently With</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-700 rounded-full flex items-center justify-center text-white font-bold">
                    {currentBorrowing.workerName?.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{currentBorrowing.workerName}</p>
                    <p className="text-xs text-orange-600 mt-1">
                      Since {new Date(currentBorrowing.borrowedAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Notes Input */}
          {(scannedTool && (mode === 'borrow' ? scannedWorker : true)) && (
            <div className="space-y-4 border-t pt-4">
              {mode === 'return' && !checkoutComplete && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Condition on Return
                  </label>
                  <select
                    value={conditionOnReturn}
                    onChange={(e) => setConditionOnReturn(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="Good">Good</option>
                    <option value="Fair">Fair</option>
                    <option value="Needs Repair">Needs Repair</option>
                    <option value="Damaged">Damaged</option>
                  </select>
                </div>
              )}

              {!checkoutComplete && (
                <Input
                  label="Notes (Optional)"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={mode === 'borrow' ? 'e.g. For wall drilling work' : 'e.g. Minor wear on blade'}
                />
              )}

              {/* Action Buttons */}
              <div className="flex gap-3">
                {checkoutComplete ? (
                  <>
                    <Button
                      onClick={() => {
                        setScannedTool(null);
                        setScannedWorker(null);
                        setSuccess(null);
                        setNotes('');
                        setCheckoutComplete(false);
                      }}
                      variant="primary"
                      className="flex-1"
                    >
                      <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                      </svg>
                      Scan Another Tool
                    </Button>
                    <Button
                      onClick={onClose}
                      variant="outline"
                      className="flex-1"
                    >
                      Done
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={mode === 'borrow' ? handleBorrow : handleReturn}
                    variant={mode === 'borrow' ? 'primary' : 'success'}
                    className="flex-1"
                    disabled={loading || (mode === 'borrow' ? !canBorrow : !canReturn)}
                  >
                    {loading ? 'Processing...' : mode === 'borrow' ? 'Confirm Checkout' : 'Confirm Return'}
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Empty State */}
          {!scannedTool && !loading && (
            <div className="text-center py-6 text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-3 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
              </svg>
              <p className="font-medium">Start by scanning a tool QR code</p>
              <p className="text-sm mt-1">Then scan the worker's QR to assign accountability</p>
            </div>
          )}

          {/* Loading State */}
          {loading && !scannedTool && (
            <div className="text-center py-6">
              <div className="animate-spin rounded-full h-10 w-10 border-4 border-orange-600 border-t-transparent mx-auto"></div>
              <p className="mt-3 text-gray-600">Processing...</p>
            </div>
          )}

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-800 mb-2">How it works</h4>
            <ol className="text-sm text-blue-700 space-y-1 list-decimal list-inside">
              <li>Scan the <strong>Tool QR code</strong> attached to the equipment</li>
              {mode === 'borrow' && (
                <li>Scan the <strong>Worker's QR code</strong> from their phone (Dashboard)</li>
              )}
              <li>Add any notes and confirm the {mode === 'borrow' ? 'checkout' : 'return'}</li>
            </ol>
          </div>
        </div>
      </Modal>

      {/* QR Scanner Modal */}
      <QRScanner
        isOpen={isQRScannerOpen}
        onClose={() => setIsQRScannerOpen(false)}
        onScan={handleQRScan}
        title={scanType === 'tool' ? 'Scan Tool QR' : 'Scan Worker QR'}
        subtitle={scanType === 'tool' ? 'Point at tool barcode' : 'Scan worker\'s phone QR'}
      />
    </>
  );
}

export default ToolBorrowModal;
