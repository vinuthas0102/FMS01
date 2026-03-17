import { Link } from 'react-router-dom';
import { Menu, Bell, User, LogOut, Building2 } from 'lucide-react';
import { useAuthStore } from '../../stores/authStore';
import { Button } from '../ui/Button';
import { useState } from 'react';

export const Header: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const [showUserMenu, setShowUserMenu] = useState(false);

  const handleLogout = async () => {
    await logout();
    window.location.href = '/';
  };

  return (
    <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center space-x-8">
            <Link to="/" className="flex items-center space-x-2">
              <Building2 className="text-primary-600" size={32} />
              <span className="text-2xl font-bold text-slate-900">FAMS</span>
            </Link>

            {isAuthenticated && (
              <nav className="hidden md:flex space-x-6">
                <Link
                  to="/properties"
                  className="text-slate-700 hover:text-primary-600 transition-colors"
                >
                  Properties
                </Link>
                <Link
                  to="/bookings"
                  className="text-slate-700 hover:text-primary-600 transition-colors"
                >
                  My Bookings
                </Link>
                {(user?.role === 'estate_manager' || user?.role === 'admin') && (
                  <Link
                    to="/dashboard"
                    className="text-slate-700 hover:text-primary-600 transition-colors"
                  >
                    Dashboard
                  </Link>
                )}
                {user?.role === 'admin' && (
                  <Link
                    to="/admin"
                    className="text-slate-700 hover:text-primary-600 transition-colors"
                  >
                    Admin
                  </Link>
                )}
              </nav>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors relative">
                  <Bell size={20} className="text-slate-700" />
                  <span className="absolute top-1 right-1 w-2 h-2 bg-danger-500 rounded-full"></span>
                </button>

                <div className="relative">
                  <button
                    onClick={() => setShowUserMenu(!showUserMenu)}
                    className="flex items-center space-x-2 p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <User size={20} className="text-slate-700" />
                    <span className="hidden md:block text-sm font-medium text-slate-700">
                      {user?.fullName}
                    </span>
                  </button>

                  {showUserMenu && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 py-2">
                      <Link
                        to="/profile"
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                      >
                        Profile
                      </Link>
                      <Link
                        to="/settings"
                        className="block px-4 py-2 text-sm text-slate-700 hover:bg-slate-100"
                      >
                        Settings
                      </Link>
                      <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-danger-600 hover:bg-slate-100 flex items-center space-x-2"
                      >
                        <LogOut size={16} />
                        <span>Logout</span>
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3">
                <Link to="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary">Get Started</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
