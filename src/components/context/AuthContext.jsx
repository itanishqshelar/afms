import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../../utils/storage';
import { api } from '../../services/api';

const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check for existing session on mount
  useEffect(() => {
    const storedUser = storage.getUser();
    const token = storage.getToken();

    if (storedUser && token) {
      setUser(storedUser);
      setIsAuthenticated(true);
    }

    setLoading(false);
  }, []);

  const login = async (username, password, role) => {
    try {
      // For Site Engineers and Workers, validate against the workers table
      if (role === 'Site Engineer' || role === 'Worker') {
        try {
          const worker = await api.workers.login(username, password);

          if (worker) {
            const userData = {
              id: worker.id,
              username: worker.username,
              role: role, // Use the selected role (Site Engineer or Worker)
              name: worker.name,
              email: worker.email || `${worker.username}@construction.com`,
              phone: worker.phone,
              projectId: worker.project_id,
              workerId: worker.id, // Store worker ID for attendance tracking
              avatar: null
            };

            const token = `worker-token-${Date.now()}`;

            // Store in localStorage
            storage.setUser(userData);
            storage.setToken(token);

            // Update state
            setUser(userData);
            setIsAuthenticated(true);

            return { success: true, user: userData };
          } else {
            return { success: false, message: 'Invalid credentials. Please check your username and password.' };
          }
        } catch (dbError) {
          console.warn('Database login failed, falling back to demo mode:', dbError);
          // Fall through to demo mode if database is not available
        }
      }

      // For other roles or fallback demo mode
      if (username && password && role) {
        // Demo credentials check
        const isDemoLogin = (username === 'demo' && password === 'demo123') ||
          (password === 'demo123');

        if (!isDemoLogin) {
          return { success: false, message: 'Invalid credentials' };
        }

        const userData = {
          id: `user-${Date.now()}`,
          username,
          role,
          name: role === 'Site Engineer' ? 'Site Engineer' :
            role === 'Project Manager' ? 'Project Manager' :
              role === 'Accounts' ? 'Accounts Manager' :
                role === 'Owner' ? 'Owner' : 'User',
          email: `${username}@construction.com`,
          avatar: null
        };

        const token = `token-${Date.now()}`;

        // Store in localStorage
        storage.setUser(userData);
        storage.setToken(token);

        // Update state
        setUser(userData);
        setIsAuthenticated(true);

        return { success: true, user: userData };
      }

      return { success: false, message: 'Please fill in all fields' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed. Please try again.' };
    }
  };

  const logout = () => {
    // Clear storage
    storage.removeUser();

    // Update state
    setUser(null);
    setIsAuthenticated(false);
  };

  const updateUser = (updates) => {
    const updatedUser = { ...user, ...updates };
    setUser(updatedUser);
    storage.setUser(updatedUser);
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    login,
    logout,
    updateUser
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export default AuthContext;

