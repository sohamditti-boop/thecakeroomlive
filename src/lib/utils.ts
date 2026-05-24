import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fixImageUrl(url: string | undefined, size: number = 800): string {
  if (!url) return '';
  
  // Use wsrv.nl image proxy to optimize Firebase Storage images on the fly
  // This converts them to WebP, compresses them, and resizes them to reduce load times
  if (url.includes('firebasestorage.googleapis.com') && !url.includes('wsrv.nl')) {
      const encoded = encodeURIComponent(url);
      return `https://wsrv.nl/?url=${encoded}&w=${size}&output=webp&q=80`;
  }
  
  return url;
}
