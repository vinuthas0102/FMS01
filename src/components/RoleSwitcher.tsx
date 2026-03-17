import { useState } from 'react';
import { Shield } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { UserRole } from '../types';

export const RoleSwitcher: React.FC = () => {
  const { devRole, setDevRole, user } = useAuthStore();
  const [isOpen, setIsOpen] = useState(false);

  if (!user) return null;

  const roles = [
    { value: null, label: 'Actual Role', color: 'bg-slate-600' },
    { value: UserRole.PUBLIC, label: 'Public User', color: 'bg-blue-600' },
    { value: UserRole.GOVT_OFFICIAL, label: 'Govt Official', color: 'bg-green-600' },
    { value: UserRole.ESTATE_MANAGER, label: 'Estate Manager', color: 'bg-orange-600' },
    { value: UserRole.ADMIN, label: 'Admin', color: 'bg-red-600' },
  ];

  const currentRole = roles.find(r => r.value === devRole) || roles[0];

  return (
    <div className="fixed bottom-4 right-4 z-50">
      <div className="relative">
        <button
          onClick={() => setIsOpen(!isOpen)}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-white shadow-lg hover:shadow-xl transition-all ${currentRole.color}`}
        >
          <Shield size={20} />
          <span className="font-medium">DEV: {currentRole.label}</span>
        </button>

        {isOpen && (
          <div className="absolute bottom-full right-0 mb-2 bg-white rounded-lg shadow-xl border border-slate-200 overflow-hidden min-w-[200px]">
            {roles.map((role) => (
              <button
                key={role.label}
                onClick={() => {
                  setDevRole(role.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors ${
                  role.value === devRole ? 'bg-slate-100 font-medium' : ''
                }`}
              >
                <div className="flex items-center space-x-2">
                  <div className={`w-3 h-3 rounded-full ${role.color}`}></div>
                  <span>{role.label}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
