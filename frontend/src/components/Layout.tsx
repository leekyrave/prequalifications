import React from 'react';
 
interface LayoutProps {
  children: React.ReactNode;
}
 
export function Layout({ children }: LayoutProps) {
  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4">
      {children}
    </div>
  );
}