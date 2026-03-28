import React from 'react';

interface ContainerProps {
  children: React.ReactNode;
  className?: string;
}

export function Container({ children, className = '' }: ContainerProps) {
  return (
    <div className={`max-w-xl mx-auto bg-white rounded-2xl shadow-md p-10 ${className}`}>
      {children}
    </div>
  );
}