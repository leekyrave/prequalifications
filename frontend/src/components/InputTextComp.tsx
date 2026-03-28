import React from 'react';

interface InputTextProps {
  id?: string;
  name?: string;
  type?: string;
  placeholder?: string;
  className?: string;
}

export function InputText({ id, name, type = 'text', placeholder, className = '' }: InputTextProps) {
  return (
    <input
      id={id}
      name={name}
      type={type}
      placeholder={placeholder}
      className={`border border-slate-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-400 transition ${className}`}
    />
  );
}