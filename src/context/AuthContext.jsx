import React, { createContext, useContext, useState, useEffect } from 'react';
import { storage } from '../utils/storage';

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
      // Mock login - in production, call actual API
      if (username && password && role) {
        const userData = {
          id: `user-${Date.now()}`,
          username,
          role,
          name: role === 'Site Worker' ? 'Site Worker' :
                role === 'Site Engineer' ? 'Site Engineer' :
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

      return { success: false, message: 'Invalid credentials' };
    } catch (error) {
      console.error('Login error:', error);
      return { success: false, message: 'Login failed' };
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
