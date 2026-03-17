import { motion, AnimatePresence } from 'framer-motion';
import { X, CheckCircle, AlertCircle, AlertTriangle, Info } from 'lucide-react';
import { useUIStore } from '../stores/uiStore';

export const NotificationToast: React.FC = () => {
  const { notifications, removeNotification } = useUIStore();

  const icons = {
    success: CheckCircle,
    error: AlertCircle,
    warning: AlertTriangle,
    info: Info,
  };

  const colors = {
    success: 'bg-success-50 border-success-500 text-success-900',
    error: 'bg-danger-50 border-danger-500 text-danger-900',
    warning: 'bg-warning-50 border-warning-500 text-warning-900',
    info: 'bg-primary-50 border-primary-500 text-primary-900',
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      <AnimatePresence>
        {notifications.map((notification) => {
          const Icon = icons[notification.type];
          return (
            <motion.div
              key={notification.id}
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 100 }}
              className={`flex items-start space-x-3 p-4 rounded-lg border-l-4 shadow-lg max-w-md ${colors[notification.type]}`}
            >
              <Icon size={24} />
              <p className="flex-1 font-medium">{notification.message}</p>
              <button
                onClick={() => removeNotification(notification.id)}
                className="p-1 hover:bg-white/50 rounded transition-colors"
              >
                <X size={18} />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
