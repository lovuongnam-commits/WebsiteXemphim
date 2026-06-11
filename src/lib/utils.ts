import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function extractYouTubeId(value: string) {
  const regex = /(?:youtu\.be\/|youtube\.com\/watch\?v=|youtube\.com\/embed\/)([\w-]{11})/;
  const match = value.match(regex);
  return match ? match[1] : null;
}

export function sanitizeText(value: string) {
  return value.replace(/[<>]/g, '').trim();
}
