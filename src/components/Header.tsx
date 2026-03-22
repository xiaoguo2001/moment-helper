import { useNavigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  rightAction?: ReactNode;
}

export default function Header({ title = '朋友圈文案库', showBack, rightAction }: HeaderProps) {
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white border-b border-gray-200 safe-area-top">
      <div className="flex items-center justify-between h-12 px-4">
        {/* 左侧 */}
        <div className="w-10 flex items-center">
          {showBack && (
            <button
              onClick={() => navigate(-1)}
              className="p-2 -ml-2 text-gray-600 active:bg-gray-100 rounded-full"
            >
              <ArrowLeft size={20} />
            </button>
          )}
        </div>

        {/* 标题 */}
        <h1 className="text-base font-medium text-gray-900 truncate">
          {title}
        </h1>

        {/* 右侧 */}
        <div className="w-10 flex items-center justify-end">
          {rightAction}
        </div>
      </div>
    </header>
  );
}