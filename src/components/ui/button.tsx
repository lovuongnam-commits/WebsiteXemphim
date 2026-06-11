'use client';

import { cn } from '@/lib/utils';
import type { ButtonHTMLAttributes } from 'react';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'ghost' | 'outline' | 'secondary';
  size?: 'default' | 'sm' | 'lg';
}

const Button = ({ className, variant = 'default', size = 'default', ...props }: ButtonProps) => {
  return (
    <button
      className={cn(
        'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-brand-950 disabled:pointer-events-none disabled:opacity-50',
        size === 'default' && 'px-5 py-3 text-sm',
        size === 'sm' && 'px-4 py-2 text-xs',
        size === 'lg' && 'px-7 py-3.5 text-base',
        variant === 'default' &&
          'bg-gradient-to-r from-primary to-primary-600 text-white shadow-glow-sm hover:shadow-glow hover:brightness-110',
        variant === 'ghost' && 'bg-white/5 text-white hover:bg-white/10',
        variant === 'outline' &&
          'border border-white/15 bg-transparent text-white hover:border-primary/50 hover:bg-primary/5',
        variant === 'secondary' &&
          'border border-white/10 bg-white/5 text-slate-200 hover:border-white/20 hover:bg-white/10',
        className
      )}
      {...props}
    />
  );
};

export default Button;
