import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  HomeIcon,
  ClockIcon,
  ClipboardIcon,
  BoxIcon,
  FolderIcon,
  DocumentIcon,
  ChartIcon,
  LogoutIcon,
  MenuIcon,
  UserIcon,
  BrainIcon,
  MapIcon,
  UsersIcon
} from '../ui/Icons';
import OfflineBanner from '../ui/OfflineBanner';
import PWAInstallPrompt from './PWAInstallPrompt';
import GoogleTranslate from '../ui/GoogleTranslate';

export const Layout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  // Role-based navigation items
  const getNavigationItems = () => {
    // Workers only see Dashboard (for attendance)
    if (user?.role === 'Worker') {
      return [
        { path: '/dashboard', label: 'Dashboard', icon: HomeIcon, roles: ['Worker'] }
      ];
    }

    const baseItems = [
      { path: '/dashboard', label: 'Dashboard', icon: HomeIcon, roles: ['all'] },
      { path: '/attendance', label: 'Attendance', icon: ClockIcon, roles: ['Project Manager'] },
      { path: '/workers', label: 'Workers', icon: UsersIcon, roles: ['Site Engineer', 'Project Manager'] },
      { path: '/site-map', label: 'Site Map', icon: MapIcon, roles: ['Project Manager', 'Owner'] },
      { path: '/dpr', label: 'Daily Report', icon: ClipboardIcon, roles: ['Site Engineer'] },
      { path: '/materials', label: 'Materials', icon: BoxIcon, roles: ['Site Engineer', 'Project Manager', 'Accounts'] },
      { path: '/projects', label: 'Projects', icon: FolderIcon, roles: ['Site Engineer', 'Project Manager', 'Owner'] },
      { path: '/invoices', label: 'Invoices', icon: DocumentIcon, roles: ['Accounts', 'Project Manager', 'Owner'] },
      { path: '/reports', label: 'Reports', icon: ChartIcon, roles: ['Project Manager', 'Owner', 'Accounts'] },
      { path: '/ml-analytics', label: 'ML Analytics', icon: BrainIcon, roles: ['Project Manager', 'Accounts', 'Owner'] },
    ];

    return baseItems.filter(item =>
      item.roles.includes('all') || item.roles.includes(user?.role)
    );
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const navItems = getNavigationItems();

  return (
    <div className="min-h-screen bg-gray-50">
      <OfflineBanner />

      {/* Mobile Header */}
      <header className="lg:hidden fixed top-0 left-0 right-0 bg-white shadow-sm z-40">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button onClick={toggleSidebar} className="p-2 hover:bg-gray-100 rounded-lg">
              <MenuIcon className="w-6 h-6 text-gray-600" />
            </button>
            <h1 className="text-lg font-bold text-primary-600">CFMS</h1>
          </div>
          <div className="flex items-center gap-2">
            <UserIcon className="w-5 h-5 text-gray-600" />
            <span className="text-sm font-medium text-gray-700">{user?.role}</span>
          </div>
        </div>
      </header>

      {/* Sidebar */}
      <aside className={`
        fixed top-0 left-0 h-full bg-white shadow-lg z-50 w-64 transform transition-transform duration-300 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        lg:translate-x-0 lg:shadow-none
      `}>
        {/* Sidebar Header */}
        <div className="p-4 border-b border-gray-200">
          <h1 className="text-xl font-bold text-primary-600">Construction FMS</h1>
          <p className="text-xs text-gray-500 mt-1">Field Management System</p>
          {/* Google Translate Widget */}
          <div className="mt-3 translate-widget">
            <GoogleTranslate />
          </div>
        </div>

        {/* User Info */}
        <div className="p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary-600 rounded-full flex items-center justify-center">
              <UserIcon className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">{user?.name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.role}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="p-4 flex-1 overflow-y-auto">
          <ul className="space-y-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.path;

              return (
                <li key={item.path}>
                  <Link
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={`
                      flex items-center gap-3 px-4 py-3 rounded-lg transition-colors
                      ${isActive
                        ? 'bg-primary-600 text-white'
                        : 'text-gray-700 hover:bg-gray-100'
                      }
                    `}
                  >
                    <Icon className="w-5 h-5" />
                    <span className="font-medium">{item.label}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Logout Button */}
        <div className="p-4 border-t border-gray-200">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors"
          >
            <LogoutIcon className="w-5 h-5" />
            <span className="font-medium">Logout</span>
          </button>
        </div>
      </aside>

      {/* Overlay for mobile */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Main Content */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen">
        <div className="p-4 md:p-6 lg:p-8">
          {children}
        </div>
      </main>

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
};

export default Layout;
