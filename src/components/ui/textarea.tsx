'use client';

import { cn } from '@/lib/utils';
import type { TextareaHTMLAttributes } from 'react';

export type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement>;

const Textarea = ({ className, ...props }: TextareaProps) => {
  return (
    <textarea
      className={cn(
        'min-h-[120px] w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white outline-none transition duration-200 placeholder:text-slate-500 hover:border-white/15 focus:border-primary/50 focus:bg-white/[0.06] focus:ring-2 focus:ring-primary/20',
        className
      )}
      {...props}
    />
  );
};

export default Textarea;
