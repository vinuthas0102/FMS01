import { create } from 'zustand';

interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  duration?: number;
}

interface Modal {
  id: string;
  isOpen: boolean;
  data?: any;
}

interface UIState {
  notifications: Notification[];
  modals: Record<string, Modal>;
  isLoading: Record<string, boolean>;
  addNotification: (notification: Omit<Notification, 'id'>) => void;
  removeNotification: (id: string) => void;
  openModal: (id: string, data?: any) => void;
  closeModal: (id: string) => void;
  setLoading: (key: string, isLoading: boolean) => void;
  isModalOpen: (id: string) => boolean;
}

export const useUIStore = create<UIState>((set, get) => ({
  notifications: [],
  modals: {},
  isLoading: {},

  addNotification: (notification) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newNotification = { ...notification, id };

    set((state) => ({
      notifications: [...state.notifications, newNotification],
    }));

    if (notification.duration !== 0) {
      setTimeout(() => {
        get().removeNotification(id);
      }, notification.duration || 5000);
    }
  },

  removeNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((n) => n.id !== id),
    })),

  openModal: (id, data) =>
    set((state) => ({
      modals: {
        ...state.modals,
        [id]: { id, isOpen: true, data },
      },
    })),

  closeModal: (id) =>
    set((state) => ({
      modals: {
        ...state.modals,
        [id]: { ...state.modals[id], isOpen: false },
      },
    })),

  setLoading: (key, isLoading) =>
    set((state) => ({
      isLoading: {
        ...state.isLoading,
        [key]: isLoading,
      },
    })),

  isModalOpen: (id) => {
    const { modals } = get();
    return modals[id]?.isOpen || false;
  },
}));
