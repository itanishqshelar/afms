import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { Modal } from './Modal';
import { Button } from './Button';
import { XIcon } from './Icons';

/**
 * WorkerQRCode Component
 * Displays a worker's unique QR code for tool borrowing accountability
 * 
 * @param {Object} props
 * @param {Object} props.worker - Worker object with id, name, username
 * @param {string} props.size - QR code size: 'sm', 'md', 'lg'
 * @param {boolean} props.showFullscreen - Whether to show fullscreen button
 */
export function WorkerQRCode({ 
  worker,
  size = 'md',
  showFullscreen = true
}) {
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);

  if (!worker) return null;

  // Generate a unique QR code value for this worker
  const qrValue = `WORKER-${worker.id || worker.username}`;

  const sizeMap = {
    sm: 80,
    md: 120,
    lg: 180
  };

  const qrSize = sizeMap[size] || sizeMap.md;

  return (
    <>
      {/* Inline QR Display */}
      <div 
        className="inline-flex flex-col items-center cursor-pointer group"
        onClick={() => showFullscreen && setIsFullscreenOpen(true)}
      >
        <div className="bg-white p-3 rounded-xl shadow-sm border-2 border-gray-200 group-hover:border-primary-400 group-hover:shadow-md transition-all">
          <QRCodeSVG
            value={qrValue}
            size={qrSize}
            level="M"
            includeMargin={false}
            bgColor="#ffffff"
            fgColor="#1f2937"
          />
        </div>
        {showFullscreen && (
          <p className="text-xs text-gray-400 mt-2 group-hover:text-primary-500 transition-colors">
            Tap to enlarge
          </p>
        )}
      </div>

      {/* Fullscreen Modal */}
      {showFullscreen && (
        <Modal
          isOpen={isFullscreenOpen}
          onClose={() => setIsFullscreenOpen(false)}
          title=""
          size="sm"
        >
          <div className="text-center py-6">
            {/* Worker Info */}
            <div className="mb-6">
              <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-3">
                {worker.name?.charAt(0).toUpperCase()}
              </div>
              <h2 className="text-xl font-bold text-gray-900">{worker.name}</h2>
              <p className="text-gray-500">@{worker.username}</p>
            </div>

            {/* Large QR Code */}
            <div className="bg-white p-6 rounded-2xl shadow-inner border-2 border-gray-100 inline-block mb-6">
              <QRCodeSVG
                value={qrValue}
                size={200}
                level="H"
                includeMargin={false}
                bgColor="#ffffff"
                fgColor="#1f2937"
              />
            </div>

            {/* Instructions */}
            <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 text-left">
              <h4 className="font-semibold text-orange-800 mb-2 flex items-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Tool Checkout
              </h4>
              <p className="text-sm text-orange-700">
                Show this QR code to the Site Engineer when borrowing or returning tools. 
                Your identity will be verified automatically.
              </p>
            </div>

            {/* Close Button */}
            <Button
              onClick={() => setIsFullscreenOpen(false)}
              variant="outline"
              className="mt-6"
            >
              Close
            </Button>
          </div>
        </Modal>
      )}
    </>
  );
}

export default WorkerQRCode;
