import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'terracotta' | 'sage' | 'plum' | 'parchment';
  className?: string;
}

const VARIANTS: Record<NonNullable<BadgeProps['variant']>, string> = {
  terracotta: 'bg-[#f7e6de] text-[#9a3412] border-[#e6c3b1]',
  sage: 'bg-[#e3efe9] text-[#2f594d] border-[#c1dad0]',
  plum: 'bg-[#ece6f2] text-[#584869] border-[#d3c7e0]',
  parchment: 'bg-[#f4ede0] text-[#4a4238] border-[#e2d7c3]',
};

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'parchment',
  className = '',
}) => {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${VARIANTS[variant]} ${className}`}
    >
      {children}
    </span>
  );
};