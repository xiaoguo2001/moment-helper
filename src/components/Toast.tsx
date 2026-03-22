import { CheckCircle, XCircle, Info } from 'lucide-react';

interface ToastProps {
  visible: boolean;
  message: string;
  type?: 'success' | 'error' | 'info';
}

export default function Toast({ visible, message, type = 'success' }: ToastProps) {
  if (!visible) return null;

  const icons = {
    success: <CheckCircle size={20} className="text-green-500" />,
    error: <XCircle size={20} className="text-red-500" />,
    info: <Info size={20} className="text-blue-500" />,
  };

  const bgColors = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200',
    info: 'bg-blue-50 border-blue-200',
  };

  return (
    <div className="fixed top-16 left-4 right-4 z-50 animate-slide-down">
      <div className={`flex items-center gap-3 px-4 py-3 rounded-lg border ${bgColors[type]} shadow-lg`}>
        {icons[type]}
        <span className="text-sm text-gray-700">{message}</span>
      </div>
    </div>
  );
}