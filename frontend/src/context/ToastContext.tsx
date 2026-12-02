import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle, AlertCircle, Info, X } from 'lucide-react';

type ToastType = 'success' | 'error' | 'info';

interface ToastItem {
  id: number;
  message: string;
  type: ToastType;
}

interface ToastContextType {
  showToast: (message: string, type?: ToastType) => void;
}

const ToastContext = createContext<ToastContextType>({ showToast: () => {} });

export const useToast = () => useContext(ToastContext);

export const ToastProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4000);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toasts.length > 0 && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.25rem',
            right: '1.25rem',
            zIndex: 3000,
            display: 'flex',
            flexDirection: 'column',
            gap: '0.6rem',
            maxWidth: '380px',
            width: 'calc(100vw - 2.5rem)',
          }}
        >
          {toasts.map(t => {
            const bg = t.type === 'success' ? '#ecfdf5' : t.type === 'error' ? '#fef2f2' : '#eff6ff';
            const color = t.type === 'success' ? '#065f46' : t.type === 'error' ? '#991b1b' : '#1e40af';
            const border = t.type === 'success' ? '#a7f3d0' : t.type === 'error' ? '#fecaca' : '#bfdbfe';
            const Icon = t.type === 'success' ? CheckCircle : t.type === 'error' ? AlertCircle : Info;

            return (
              <div
                key={t.id}
                className="fade-in"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '0.65rem',
                  padding: '0.8rem 1rem',
                  borderRadius: 'var(--radius-md)',
                  backgroundColor: bg,
                  color,
                  border: `1px solid ${border}`,
                  boxShadow: 'var(--shadow-lg)',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <Icon size={17} style={{ flexShrink: 0 }} />
                  <span>{t.message}</span>
                </div>
                <button
                  type="button"
                  onClick={() => dismiss(t.id)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'inherit', padding: '0.1rem' }}
                  aria-label="Close notification"
                >
                  <X size={15} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </ToastContext.Provider>
  );
};
