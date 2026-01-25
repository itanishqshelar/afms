import React, { useState } from 'react';
import { usePWAInstall } from '../context/usePWAInstall';
import { useAuth } from '../context/AuthContext';
import { XIcon, DownloadIcon, CheckIcon } from '../ui/Icons';

const PWAInstallPrompt = () => {
    const { isInstallable, promptInstall } = usePWAInstall();
    const { user } = useAuth();
    const [dismissed, setDismissed] = useState(false);

    // Only show if:
    // 1. Browser says it's installable
    // 2. User is logged in
    // 3. User is a Site Worker (as per request)
    // 4. User hasn't dismissed it in this session
    if (!isInstallable || dismissed || !user || user.role !== 'Site Worker') {
        return null;
    }

    return (
        <div className="fixed bottom-4 left-4 right-4 z-[60] animate-in slide-in-from-bottom-5 duration-500">
            <div className="bg-gradient-to-r from-gray-900/95 to-gray-800/95 backdrop-blur-md border border-white/10 p-4 rounded-2xl shadow-2xl flex flex-col gap-4 max-w-md mx-auto">
                <div className="flex items-start justify-between">
                    <div className="flex gap-3">
                        <div className="bg-orange-500/20 p-2 rounded-xl border border-orange-500/20">
                            <DownloadIcon className="w-6 h-6 text-orange-500" />
                        </div>
                        <div>
                            <h3 className="text-white font-semibold text-lg">Install App</h3>
                            <p className="text-gray-400 text-sm">Add CSMS to your home screen for quick access and offline mode.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setDismissed(true)}
                        className="text-gray-400 hover:text-white transition-colors"
                    >
                        <XIcon className="w-5 h-5" />
                    </button>
                </div>

                <div className="flex gap-3 pt-1">
                    <button
                        onClick={promptInstall}
                        className="flex-1 bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-white font-medium py-2.5 px-4 rounded-xl shadow-lg shadow-orange-500/20 flex items-center justify-center gap-2 transition-all active:scale-95"
                    >
                        <CheckIcon className="w-5 h-5" />
                        Install Now
                    </button>
                    <button
                        onClick={() => setDismissed(true)}
                        className="px-4 py-2.5 rounded-xl text-gray-300 font-medium hover:bg-white/5 border border-transparent hover:border-white/10 transition-all"
                    >
                        Later
                    </button>
                </div>
            </div>
        </div>
    );
};

export default PWAInstallPrompt;
