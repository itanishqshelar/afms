import React, { useRef, useState, useCallback, useEffect } from 'react';
import jsQR from 'jsqr';
import { Button } from './Button';
import { XIcon, RefreshIcon } from './Icons';
import { Loader } from './Loader';

/**
 * QRScanner Component
 * Scans QR codes using device camera for tool checkout/return
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the scanner modal is open
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Function} props.onScan - Callback with scanned QR code data (string)
 * @param {string} props.title - Modal title
 * @param {string} props.subtitle - Modal subtitle
 */
export function QRScanner({ 
  isOpen, 
  onClose, 
  onScan,
  title = 'Scan QR Code',
  subtitle = 'Point camera at tool QR code'
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  const animationRef = useRef(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cameraFacing, setCameraFacing] = useState('environment'); // 'environment' for back camera
  const [lastScanned, setLastScanned] = useState(null);

  // Start camera stream
  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    setLastScanned(null);
    
    try {
      // Stop any existing stream
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }

      const constraints = {
        video: {
          facingMode: cameraFacing,
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      
      setIsLoading(false);
      
      // Start QR code scanning loop
      startScanning();
      
    } catch (err) {
      console.error('Camera access error:', err);
      setError(
        err.name === 'NotAllowedError' 
          ? 'Camera permission denied. Please allow camera access.'
          : err.name === 'NotFoundError'
          ? 'No camera found on this device.'
          : 'Failed to access camera. Please try again.'
      );
      setIsLoading(false);
    }
  }, [cameraFacing]);

  // QR code scanning loop
  const startScanning = useCallback(() => {
    const scan = () => {
      if (!videoRef.current || !canvasRef.current) {
        animationRef.current = requestAnimationFrame(scan);
        return;
      }
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (video.readyState !== video.HAVE_ENOUGH_DATA) {
        animationRef.current = requestAnimationFrame(scan);
        return;
      }

      // Set canvas size to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Draw current frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      try {
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });
        
        if (code && code.data) {
          // QR code found!
          setLastScanned(code.data);
          
          // Stop scanning and notify parent
          if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
          }
          if (animationRef.current) {
            cancelAnimationFrame(animationRef.current);
          }
          
          onScan(code.data);
          return;
        }
      } catch (e) {
        // Canvas might not be ready
      }
      
      animationRef.current = requestAnimationFrame(scan);
    };
    
    animationRef.current = requestAnimationFrame(scan);
  }, [onScan]);

  // Cleanup on unmount or close
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      setLastScanned(null);
      setError(null);
    }
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isOpen, startCamera]);

  // Toggle camera facing
  const toggleCamera = useCallback(() => {
    setCameraFacing(prev => prev === 'user' ? 'environment' : 'user');
  }, []);

  useEffect(() => {
    if (isOpen) {
      startCamera();
    }
  }, [cameraFacing]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className="bg-gradient-to-r from-orange-600 to-orange-700 text-white px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
                </svg>
              </div>
              <div>
                <h2 className="font-semibold text-lg">{title}</h2>
                <p className="text-orange-100 text-sm">{subtitle}</p>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <XIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Camera View */}
        <div className="relative bg-gray-900">
          {/* Loading State */}
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10">
              <div className="text-center text-white">
                <Loader size="lg" />
                <p className="mt-3 text-sm">Starting camera...</p>
              </div>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="absolute inset-0 flex items-center justify-center bg-gray-900 z-10 p-6">
              <div className="text-center text-white">
                <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                  <XIcon className="w-8 h-8 text-red-400" />
                </div>
                <p className="text-red-400 mb-4">{error}</p>
                <Button onClick={startCamera} variant="outline" size="sm">
                  Try Again
                </Button>
              </div>
            </div>
          )}

          {/* Video Preview */}
          <div className="relative">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-80 object-cover"
            />
            
            {/* QR Scanner Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              {/* Corner brackets for QR frame */}
              <div className="relative w-48 h-48">
                {/* Top-left corner */}
                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-orange-400 rounded-tl-lg" />
                {/* Top-right corner */}
                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-orange-400 rounded-tr-lg" />
                {/* Bottom-left corner */}
                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-orange-400 rounded-bl-lg" />
                {/* Bottom-right corner */}
                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-orange-400 rounded-br-lg" />
                
                {/* Scanning line animation */}
                <div className="absolute inset-x-2 h-0.5 bg-orange-400 animate-pulse" style={{ animation: 'scanLine 2s ease-in-out infinite' }} />
              </div>
            </div>
            
            {/* Scanning Status */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className="px-4 py-2 rounded-full text-sm font-medium bg-gray-800/80 text-gray-300">
                <span className="inline-block w-2 h-2 bg-orange-400 rounded-full mr-2 animate-pulse"></span>
                Scanning for QR code...
              </div>
            </div>

            {/* Camera Toggle Button */}
            <button
              onClick={toggleCamera}
              className="absolute top-4 right-4 p-2 bg-black/50 rounded-full text-white hover:bg-black/70 transition-colors"
              title="Switch Camera"
            >
              <RefreshIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Instructions */}
        <div className="px-6 py-4 border-t bg-orange-50">
          <p className="text-xs text-orange-600 text-center">
            Position the QR code within the frame. The scanner will automatically detect it.
          </p>
        </div>
      </div>

      {/* CSS for scanning animation */}
      <style>{`
        @keyframes scanLine {
          0%, 100% { top: 10%; opacity: 0.5; }
          50% { top: 80%; opacity: 1; }
        }
      `}</style>
    </div>
  );
}

export default QRScanner;
