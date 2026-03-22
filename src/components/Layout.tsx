import type { ReactNode } from 'react';
import Header from './Header';

interface LayoutProps {
  children: ReactNode;
  title?: string;
  showBack?: boolean;
  rightAction?: ReactNode;
}

export default function Layout({ children, title, showBack, rightAction }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header title={title} showBack={showBack} rightAction={rightAction} />
      <main className="flex-1 overflow-y-auto pb-16">
        {children}
      </main>
    </div>
  );
}