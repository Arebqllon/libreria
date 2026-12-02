'use client';

import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';

interface ButtonProps extends Omit<HTMLMotionProps<'button'>, 'children'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'ghost' | 'terracotta' | 'sage';
  size?: 'sm' | 'md' | 'lg';
}

const VARIANT_CLASSES: Record<NonNullable<ButtonProps['variant']>, string> = {
  primary: 'bg-[#1f1d1b] text-[#fbf8f2] hover:bg-[#36322e] shadow-xs',
  secondary:
    'bg-[#fffdf9] text-[#1f1d1b] border border-[#dfd5c3] hover:bg-[#f5efe4] hover:border-[#cbbba0]',
  ghost: 'bg-transparent text-[#5c5349] hover:bg-[#f2eadc] hover:text-[#1f1d1b]',
  terracotta: 'bg-[#b4532a] text-[#fffdf9] hover:bg-[#96411e] shadow-xs',
  sage: 'bg-[#4d7c6f] text-[#fffdf9] hover:bg-[#3e665b] shadow-xs',
};

const SIZE_CLASSES: Record<NonNullable<ButtonProps['size']>, string> = {
  sm: 'px-3.5 py-1.5 text-xs rounded-xl',
  md: 'px-5 py-2.5 text-sm rounded-2xl',
  lg: 'px-6 py-3.5 text-base rounded-2xl',
};

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  className = '',
  ...props
}) => {
  return (
    <motion.button
      whileHover={{ scale: 1.015 }}
      whileTap={{ scale: 0.985 }}
      transition={{ type: 'spring', stiffness: 420, damping: 28 }}
      className={`inline-flex items-center justify-center gap-2 font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:pointer-events-none ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};