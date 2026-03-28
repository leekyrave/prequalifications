import React from 'react';

interface FormRowProps {
  children: React.ReactNode;
  className?: string;
}

export function FormRow({ children, className = '' }: FormRowProps) {
  return (
    <div className={`flex flex-col gap-1 text-slate-900 ${className}`}>
      {children}
    </div>
  );
}