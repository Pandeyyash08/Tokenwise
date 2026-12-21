import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export function Card({ children, className = '' }: CardProps) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-sm transition-[border-color,box-shadow] duration-150 ${className}`}
    >
      {children}
    </div>
  );
}
