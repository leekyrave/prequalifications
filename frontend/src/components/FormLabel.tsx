import React from 'react';

interface FormLabelProps {
  children: React.ReactNode;
  htmlFor?: string;
}

export function FormLabel({ children, htmlFor }: FormLabelProps) {
  return (
    <label
      htmlFor={htmlFor}
      className="text-sm font-semibold text-slate-700"
    >
      {children}
    </label>
  );
}