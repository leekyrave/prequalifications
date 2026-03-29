import React from 'react';

interface FormLabelProps {
  children: React.ReactNode;
  htmlFor?: string;
}

export function FormLabel({ children, htmlFor }: FormLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="font-medium text-2xl font-weight-bold text-slate-700"
    >
      {children}
    </label>
  );
}