import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './index.css';
import { initDB } from './utils/db';

// Check if we're in development mode
const isDevelopment = import.meta.env.DEV;

// Initialize IndexedDB only in production
if (!isDevelopment) {
  initDB().then(() => {
    console.log('IndexedDB initialized');
  }).catch(error => {
    console.error('Failed to initialize IndexedDB:', error);
  });
} else {
  console.log('Development mode: Skipping IndexedDB initialization');
}

// Register service worker for PWA only in production
if ('serviceWorker' in navigator && !isDevelopment) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').then(
      (registration) => {
        console.log('ServiceWorker registration successful');
      },
      (err) => {
        console.log('ServiceWorker registration failed: ', err);
      }
    );
  });
} else if (isDevelopment) {
  console.log('Development mode: Skipping ServiceWorker registration');
  // Unregister any existing service workers in development
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      for (const registration of registrations) {
        registration.unregister();
        console.log('Unregistered existing ServiceWorker');
      }
    });
  }
}

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
