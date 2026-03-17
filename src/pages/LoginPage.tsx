import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Building2, Mail, Lock, User, Shield, Copy, LogIn } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Card } from '../components/ui/Card';
import { useAuthStore } from '../stores/authStore';
import { useUIStore } from '../stores/uiStore';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { addNotification } = useUIStore();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const demoAccounts = [
    {
      type: 'General Public',
      email: 'public.demo@fams.gov.in',
      password: 'Demo@123456',
      icon: User,
      color: 'blue',
      description: 'Browse and book properties',
    },
    {
      type: 'Government Official',
      email: 'officer.demo@fams.gov.in',
      password: 'Demo@123456',
      icon: Shield,
      color: 'green',
      description: 'Manage bookings and properties',
    },
  ];

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    addNotification({
      type: 'success',
      message: `${label} copied to clipboard!`,
    });
  };

  const quickLogin = (demoEmail: string, demoPassword: string) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await login(email, password);
      addNotification({
        type: 'success',
        message: 'Login successful! Welcome back.',
      });
      navigate('/');
    } catch (error: any) {
      addNotification({
        type: 'error',
        message: error.message || 'Login failed. Please check your credentials.',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-cyan-50 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-8">
          <div className="flex items-center justify-center space-x-2 mb-4">
            <Building2 className="text-primary-600" size={40} />
            <span className="text-3xl font-bold text-slate-900">FAMS</span>
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Welcome Back</h1>
          <p className="text-slate-600">Sign in to your account to continue</p>
        </div>

        <Card variant="glass">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="your.email@example.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-12 pr-4 py-3 rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-primary-500"
                  placeholder="Enter your password"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center">
                <input type="checkbox" className="rounded border-slate-300 text-primary-600 focus:ring-primary-500" />
                <span className="ml-2 text-sm text-slate-600">Remember me</span>
              </label>
              <Link to="/forgot-password" className="text-sm text-primary-600 hover:text-primary-700">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" size="lg" className="w-full" isLoading={isLoading}>
              Sign In
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-slate-600">
              Don't have an account?{' '}
              <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                Sign up
              </Link>
            </p>
          </div>
        </Card>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-8"
        >
          <div className="text-center mb-4">
            <h3 className="text-lg font-semibold text-slate-800">Demo Accounts</h3>
            <p className="text-sm text-slate-600 mt-1">Try the application with pre-configured accounts</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {demoAccounts.map((account, index) => {
              const IconComponent = account.icon;
              const colorClasses = {
                blue: {
                  bg: 'bg-blue-50',
                  border: 'border-blue-200',
                  icon: 'text-blue-600',
                  badge: 'bg-blue-100 text-blue-700',
                  button: 'bg-blue-600 hover:bg-blue-700',
                },
                green: {
                  bg: 'bg-green-50',
                  border: 'border-green-200',
                  icon: 'text-green-600',
                  badge: 'bg-green-100 text-green-700',
                  button: 'bg-green-600 hover:bg-green-700',
                },
              }[account.color];

              return (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                  className={`${colorClasses.bg} ${colorClasses.border} border-2 rounded-xl p-5 backdrop-blur-sm transition-all hover:shadow-lg`}
                >
                  <div className="flex items-start space-x-3 mb-4">
                    <div className={`${colorClasses.icon} p-2 rounded-lg bg-white/80`}>
                      <IconComponent size={24} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h4 className="font-semibold text-slate-900">{account.type}</h4>
                      </div>
                      <p className="text-xs text-slate-600 mt-1">{account.description}</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="bg-white/80 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">Email</span>
                        <button
                          onClick={() => copyToClipboard(account.email, 'Email')}
                          className="text-slate-400 hover:text-slate-600 transition-colors"
                          type="button"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                      <p className="text-sm font-mono text-slate-700 break-all">{account.email}</p>
                    </div>

                    <div className="bg-white/80 rounded-lg p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">Password</span>
                        <button
                          onClick={() => copyToClipboard(account.password, 'Password')}
                          className="text-slate-400 hover:text-slate-600 transition-colors"
                          type="button"
                        >
                          <Copy size={14} />
                        </button>
                      </div>
                      <p className="text-sm font-mono text-slate-700">{account.password}</p>
                    </div>

                    <button
                      onClick={() => quickLogin(account.email, account.password)}
                      className={`w-full ${colorClasses.button} text-white py-2.5 rounded-lg font-medium transition-all hover:shadow-md flex items-center justify-center space-x-2`}
                      type="button"
                    >
                      <LogIn size={16} />
                      <span>Quick Login</span>
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
};
