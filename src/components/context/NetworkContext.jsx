import React, { createContext, useContext, useState, useEffect } from 'react';
import { addNetworkListener, removeNetworkListener, isOnline as checkOnlineStatus } from '../../utils/network';

const NetworkContext = createContext(null);

export const useNetwork = () => {
  const context = useContext(NetworkContext);
  if (!context) {
    throw new Error('useNetwork must be used within NetworkProvider');
  }
  return context;
};

export const NetworkProvider = ({ children }) => {
  const [isOnline, setIsOnline] = useState(checkOnlineStatus());
  const [pendingSyncCount, setPendingSyncCount] = useState(0);

  useEffect(() => {
    const handleNetworkChange = (status) => {
      setIsOnline(status);
      
      if (status) {
        // Show notification that we're back online
        console.log('Network is back online');
      } else {
        console.log('Network is offline');
      }
    };

    // Add network listener
    addNetworkListener(handleNetworkChange);

    // Cleanup
    return () => {
      removeNetworkListener(handleNetworkChange);
    };
  }, []);

  const value = {
    isOnline,
    pendingSyncCount,
    setPendingSyncCount
  };

  return (
    <NetworkContext.Provider value={value}>
      {children}
    </NetworkContext.Provider>
  );
};

export default NetworkContext;
