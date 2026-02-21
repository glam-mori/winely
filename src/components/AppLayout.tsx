'use client';

import BottomNav from './BottomNav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="app-container">
      <div className="page-content">
        {children}
      </div>
      <BottomNav />
    </div>
  );
}
