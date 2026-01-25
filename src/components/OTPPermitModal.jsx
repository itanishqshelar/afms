import React, { useState, useEffect } from 'react';
import { Modal } from './ui/Modal';
import Button from './ui/Button';
import { AlertIcon, CheckIcon, ShieldCheckIcon } from './ui/Icons';

// Hazard types for permit requests
const HAZARD_TYPES = [
    { id: 'height_work', label: 'Height Work (Working at elevation)', icon: '🏗️' },
    { id: 'electrical', label: 'Electrical Work', icon: '⚡' },
    { id: 'confined_space', label: 'Confined Space Entry', icon: '🚧' },
    { id: 'hot_work', label: 'Hot Work (Welding/Cutting)', icon: '🔥' },
    { id: 'excavation', label: 'Excavation', icon: '🕳️' },
    { id: 'chemical', label: 'Chemical Handling', icon: '☣️' },
    { id: 'lifting', label: 'Heavy Lifting/Crane Operations', icon: '🏋️' },
    { id: 'demolition', label: 'Demolition Work', icon: '💥' },
    { id: 'other', label: 'Other Hazardous Work', icon: '⚠️' }
];

export const OTPPermitModal = ({
    isOpen,
    onClose,
    onSubmit,
    user,
    assignedProject,
    isLoading = false
}) => {
    const [hazardType, setHazardType] = useState('');
    const [description, setDescription] = useState('');
    const [location, setLocation] = useState('');
    const [submittedPermit, setSubmittedPermit] = useState(null);
    const [copySuccess, setCopySuccess] = useState(false);
    const [error, setError] = useState('');

    // Reset form when modal opens
    useEffect(() => {
        if (isOpen) {
            setHazardType('');
            setDescription('');
            setLocation('');
            setSubmittedPermit(null);
            setCopySuccess(false);
            setError('');
        }
    }, [isOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!hazardType) {
            setError('Please select a hazard type');
            return;
        }

        if (!description.trim()) {
            setError('Please provide a description of the work');
            return;
        }

        try {
            const permitData = {
                requester_id: user?.id || user?.username,
                requester_name: user?.name,
                project_id: assignedProject?.id || null,
                hazard_type: hazardType,
                description: description.trim(),
                location: location.trim() || assignedProject?.location || 'Not specified'
            };

            const result = await onSubmit(permitData);
            setSubmittedPermit(result);
        } catch (err) {
            setError(err.message || 'Failed to submit permit request');
        }
    };

    const copyOTP = async () => {
        if (submittedPermit?.otp_code) {
            try {
                await navigator.clipboard.writeText(submittedPermit.otp_code);
                setCopySuccess(true);
                setTimeout(() => setCopySuccess(false), 2000);
            } catch (err) {
                console.error('Failed to copy OTP:', err);
            }
        }
    };

    const selectedHazard = HAZARD_TYPES.find(h => h.id === hazardType);

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Request Permit to Work" size="md">
            {!submittedPermit ? (
                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Hazard Type Selection */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Hazard Type <span className="text-red-500">*</span>
                        </label>
                        <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto">
                            {HAZARD_TYPES.map((hazard) => (
                                <button
                                    key={hazard.id}
                                    type="button"
                                    onClick={() => setHazardType(hazard.id)}
                                    className={`flex items-center gap-3 p-3 rounded-lg border-2 transition-all text-left ${hazardType === hazard.id
                                            ? 'border-orange-500 bg-orange-50 text-orange-700'
                                            : 'border-gray-200 hover:border-gray-300 bg-white'
                                        }`}
                                >
                                    <span className="text-xl">{hazard.icon}</span>
                                    <span className="font-medium text-sm">{hazard.label}</span>
                                </button>
                            ))}
                        </div>
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Work Description <span className="text-red-500">*</span>
                        </label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Describe the hazardous work you need to perform..."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 resize-none"
                            rows={3}
                        />
                    </div>

                    {/* Location */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Specific Location
                        </label>
                        <input
                            type="text"
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                            placeholder={assignedProject?.location || 'Enter specific work location'}
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500"
                        />
                    </div>

                    {/* Error Message */}
                    {error && (
                        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm flex items-center gap-2">
                            <AlertIcon className="w-5 h-5" />
                            {error}
                        </div>
                    )}

                    {/* Submit Button */}
                    <div className="flex gap-3">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={onClose}
                            className="flex-1"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="warning"
                            disabled={isLoading || !hazardType || !description.trim()}
                            className="flex-1 bg-orange-500 hover:bg-orange-600 text-white"
                        >
                            {isLoading ? 'Submitting...' : 'Request Permit'}
                        </Button>
                    </div>
                </form>
            ) : (
                /* Success State - Show OTP */
                <div className="text-center py-6 space-y-6">
                    <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                        <ShieldCheckIcon className="w-10 h-10 text-green-600" />
                    </div>

                    <div>
                        <h3 className="text-xl font-bold text-gray-900 mb-2">Permit Requested!</h3>
                        <p className="text-gray-600 text-sm">
                            Share this OTP with the Safety Officer for verification
                        </p>
                    </div>

                    {/* OTP Display */}
                    <div className="bg-gradient-to-r from-orange-100 to-amber-100 border-2 border-orange-300 rounded-xl p-6">
                        <p className="text-sm font-medium text-orange-700 mb-2">Your OTP Code</p>
                        <div className="flex items-center justify-center gap-2">
                            <span className="text-4xl font-mono font-bold text-gray-900 tracking-widest">
                                {submittedPermit.otp_code}
                            </span>
                            <button
                                onClick={copyOTP}
                                className="p-2 rounded-lg hover:bg-orange-200 transition-colors"
                                title="Copy OTP"
                            >
                                {copySuccess ? (
                                    <CheckIcon className="w-6 h-6 text-green-600" />
                                ) : (
                                    <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                                    </svg>
                                )}
                            </button>
                        </div>
                        {copySuccess && (
                            <p className="text-green-600 text-sm mt-2">Copied to clipboard!</p>
                        )}
                    </div>

                    {/* Permit Details */}
                    <div className="bg-gray-50 rounded-lg p-4 text-left text-sm">
                        <div className="space-y-2">
                            <div className="flex justify-between">
                                <span className="text-gray-500">Hazard Type:</span>
                                <span className="font-medium flex items-center gap-1">
                                    {selectedHazard?.icon} {selectedHazard?.label}
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Status:</span>
                                <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                    Pending Approval
                                </span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-gray-500">Valid for:</span>
                                <span className="font-medium">24 hours</span>
                            </div>
                        </div>
                    </div>

                    {/* Warning Note */}
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 text-left">
                        <p className="text-amber-800 text-sm">
                            <strong>⚠️ Important:</strong> Do not start hazardous work until the Safety Officer has verified and approved your permit.
                        </p>
                    </div>

                    <Button
                        onClick={onClose}
                        variant="primary"
                        className="w-full"
                    >
                        Done
                    </Button>
                </div>
            )}
        </Modal>
    );
};

export default OTPPermitModal;
