'use client';

import { cn } from '@/lib/utils';
import type { InputHTMLAttributes } from 'react';

export type InputProps = InputHTMLAttributes<HTMLInputElement>;

const Input = ({ className, ...props }: InputProps) => {
  return (
    <input
      className={cn(
        'flex h-12 w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 text-sm text-white outline-none transition duration-200 placeholder:text-slate-500 hover:border-white/15 focus:border-primary/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-primary/20',
        className
      )}
      {...props}
    />
  );
};

export default Input;
