import React, { useRef, useState, useCallback, useEffect } from 'react';
import { Button } from './Button';
import { CameraIcon, CheckIcon, XIcon, RefreshIcon } from './Icons';
import { Loader } from './Loader';

/**
 * FacialCapture Component
 * Captures face photo using device camera for attendance verification
 * 
 * @param {Object} props
 * @param {boolean} props.isOpen - Whether the capture modal is open
 * @param {Function} props.onClose - Callback when modal is closed
 * @param {Function} props.onCapture - Callback with captured image data (base64)
 * @param {string} props.mode - 'register' for registration, 'verify' for check-in verification
 * @param {string} props.workerName - Name of worker for display
 * @param {string} props.referenceImage - Reference face image URL for verification mode
 */
export function FacialCapture({ 
  isOpen, 
  onClose, 
  onCapture, 
  mode = 'verify',
  workerName = 'Worker',
  referenceImage = null 
}) {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);
  
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [faceDetected, setFaceDetected] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [cameraFacing, setCameraFacing] = useState('user'); // 'user' for front camera

  // Start camera stream
  const startCamera = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    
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
      
      // Start simple face detection (border color change when face is centered)
      startFaceDetection();
      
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

  // Simple face detection using canvas analysis
  // For hackathon demo - checks if there's significant content in center of frame
  const startFaceDetection = useCallback(() => {
    const detectFace = () => {
      if (!videoRef.current || !canvasRef.current || capturedImage) return;
      
      const video = videoRef.current;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      
      // Set canvas size to match video
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      
      // Draw current frame
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      
      // Simple detection: check center region for skin-tone colors
      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      const sampleSize = 100;
      
      try {
        const imageData = ctx.getImageData(
          centerX - sampleSize / 2,
          centerY - sampleSize / 2,
          sampleSize,
          sampleSize
        );
        
        // Count pixels that might be skin-tone (simple heuristic)
        let skinPixels = 0;
        const data = imageData.data;
        
        for (let i = 0; i < data.length; i += 4) {
          const r = data[i];
          const g = data[i + 1];
          const b = data[i + 2];
          
          // Simple skin tone detection (works for various skin tones)
          if (r > 60 && g > 40 && b > 20 && 
              r > g && r > b && 
              Math.abs(r - g) > 15 &&
              r - b > 15) {
            skinPixels++;
          }
        }
        
        const skinRatio = skinPixels / (sampleSize * sampleSize / 4);
        setFaceDetected(skinRatio > 0.15); // At least 15% skin-like pixels
        
      } catch (e) {
        // Canvas might not be ready
      }
      
      requestAnimationFrame(detectFace);
    };
    
    requestAnimationFrame(detectFace);
  }, [capturedImage]);

  // Capture photo from video stream
  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !canvasRef.current) return;
    
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    
    canvas.width = video.videoWidth || 640;
    canvas.height = video.videoHeight || 480;
    
    // Mirror the image for selfie camera
    ctx.translate(canvas.width, 0);
    ctx.scale(-1, 1);
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    ctx.setTransform(1, 0, 0, 1, 0, 0); // Reset transform
    
    const imageDataUrl = canvas.toDataURL('image/jpeg', 0.8);
    setCapturedImage(imageDataUrl);
    
    // Stop the video stream after capture
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
    }
  }, []);

  // Retake photo
  const retakePhoto = useCallback(() => {
    setCapturedImage(null);
    setFaceDetected(false);
    startCamera();
  }, [startCamera]);

  // Submit captured photo
  const handleSubmit = useCallback(async () => {
    if (!capturedImage) return;
    
    setIsProcessing(true);
    
    try {
      // Convert base64 to blob for upload
      const response = await fetch(capturedImage);
      const blob = await response.blob();
      
      await onCapture({
        imageDataUrl: capturedImage,
        blob: blob,
        timestamp: new Date().toISOString()
      });
      
    } catch (err) {
      console.error('Failed to process captured image:', err);
      setError('Failed to process image. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  }, [capturedImage, onCapture]);

  // Cleanup on unmount or close
  useEffect(() => {
    if (isOpen) {
      startCamera();
    } else {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
      setCapturedImage(null);
      setFaceDetected(false);
      setError(null);
    }
    
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, [isOpen, startCamera]);

  // Toggle camera facing
  const toggleCamera = useCallback(() => {
    setCameraFacing(prev => prev === 'user' ? 'environment' : 'user');
  }, []);

  useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera();
    }
  }, [cameraFacing]);

  if (!isOpen) return null;

  // Theme colors based on mode
  const headerGradient = mode === 'register' 
    ? 'bg-gradient-to-r from-blue-600 to-blue-700' 
    : 'bg-gradient-to-r from-green-600 to-green-700';
  const headerSubtitle = mode === 'register' ? 'text-blue-100' : 'text-green-100';

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        {/* Header */}
        <div className={`${headerGradient} text-white px-6 py-4`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <CameraIcon className="w-6 h-6" />
              </div>
              <div>
                <h2 className="font-semibold text-lg">
                  {mode === 'register' ? 'Register Face' : 'Scan Attendance'}
                </h2>
                <p className={`${headerSubtitle} text-sm`}>{workerName}</p>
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
          <div className={`relative ${capturedImage ? 'hidden' : ''}`}>
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className="w-full h-80 object-cover"
              style={{ transform: 'scaleX(-1)' }} // Mirror for selfie
            />
            
            {/* Face Detection Overlay */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div 
                className={`w-48 h-56 border-4 rounded-3xl transition-colors duration-300 ${
                  faceDetected 
                    ? 'border-green-400 shadow-lg shadow-green-400/30' 
                    : 'border-white/50'
                }`}
              />
            </div>
            
            {/* Face Detection Status */}
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
              <div className={`px-4 py-2 rounded-full text-sm font-medium ${
                faceDetected 
                  ? 'bg-green-500 text-white' 
                  : 'bg-gray-800/80 text-gray-300'
              }`}>
                {faceDetected ? '✓ Face Detected' : 'Position your face in the frame'}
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

          {/* Captured Image Preview */}
          {capturedImage && (
            <div className="relative">
              <img 
                src={capturedImage} 
                alt="Captured face" 
                className="w-full h-80 object-cover"
              />
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
                <div className="px-4 py-2 rounded-full text-sm font-medium bg-green-500 text-white">
                  ✓ Photo Captured
                </div>
              </div>
            </div>
          )}

          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />
        </div>

        {/* Reference Image Comparison (for verification mode) */}
        {mode === 'verify' && referenceImage && capturedImage && (
          <div className="px-6 py-4 bg-gray-50 border-t">
            <p className="text-sm text-gray-500 mb-2 text-center">Comparing with registered face</p>
            <div className="flex items-center justify-center gap-4">
              <div className="text-center">
                <img 
                  src={referenceImage} 
                  alt="Registered face" 
                  className="w-20 h-20 object-cover rounded-lg border-2 border-gray-200"
                />
                <p className="text-xs text-gray-500 mt-1">Registered</p>
              </div>
              <div className="text-2xl text-gray-400">↔</div>
              <div className="text-center">
                <img 
                  src={capturedImage} 
                  alt="Current capture" 
                  className="w-20 h-20 object-cover rounded-lg border-2 border-blue-400"
                />
                <p className="text-xs text-gray-500 mt-1">Current</p>
              </div>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="px-6 py-4 border-t bg-white">
          {!capturedImage ? (
            <Button
              onClick={capturePhoto}
              disabled={isLoading || !faceDetected}
              className="w-full"
              size="lg"
              variant={mode === 'verify' ? 'success' : 'primary'}
            >
              <CameraIcon className="w-5 h-5 mr-2" />
              {mode === 'verify' ? 'Scan Face' : 'Capture Photo'}
            </Button>
          ) : (
            <div className="flex gap-3">
              <Button
                onClick={retakePhoto}
                variant="outline"
                className="flex-1"
                disabled={isProcessing}
              >
                <RefreshIcon className="w-4 h-4 mr-2" />
                Retake
              </Button>
              <Button
                onClick={handleSubmit}
                className="flex-1"
                disabled={isProcessing}
                variant={mode === 'verify' ? 'success' : 'primary'}
              >
                {isProcessing ? (
                  <>
                    <Loader size="sm" className="mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CheckIcon className="w-4 h-4 mr-2" />
                    {mode === 'register' ? 'Register Face' : 'Mark Attendance'}
                  </>
                )}
              </Button>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className={`px-6 py-3 border-t text-center ${mode === 'verify' ? 'bg-green-50' : 'bg-blue-50'}`}>
          <p className={`text-xs ${mode === 'verify' ? 'text-green-600' : 'text-blue-600'}`}>
            {mode === 'register' 
              ? 'This photo will be used to verify identity during attendance check-in.'
              : 'Position worker\'s face in the frame. Face will be matched with registered photo.'
            }
          </p>
        </div>
      </div>
    </div>
  );
}

export default FacialCapture;
