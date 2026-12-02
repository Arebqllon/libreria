// src/components/atoms/GifMedia.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { BookOpen } from 'lucide-react';

export interface GifMediaProps {
  src?: string;
  alt: string;
  width?: number;
  height?: number;
  className?: string;
  sizes?: string;
  priority?: boolean;
}

export const GifMedia: React.FC<GifMediaProps> = ({
  src,
  alt,
  width = 360,
  height = 220,
  className = '',
  sizes = '(max-width: 768px) 100vw, 360px',
  priority = false,
}) => {
  const [hasError, setHasError] = useState<boolean>(false);
  const resolvedSrc =
    typeof src === 'string' && src.trim().length > 0
      ? src.trim()
      : '/gifs/categoria-fantasia.gif';

  if (hasError) {
    return (
      <div
        className={`flex min-h-24 w-full flex-col items-center justify-center rounded-2xl border border-[#e6dccb] bg-[#f3ece0] p-3 text-center text-[#6e6457] ${className}`}
      >
        <BookOpen className="h-6 w-6 text-[#b4532a]" />
        <span className="mt-1 text-xs font-medium">{alt}</span>
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden rounded-2xl border border-[#e6dccb] bg-[#f3ece0] ${className}`}
    >
      <Image
        src={resolvedSrc}
        alt={alt}
        width={width}
        height={height}
        unoptimized
        priority={priority}
        sizes={sizes}
        onError={() => setHasError(true)}
        className="h-full w-full object-cover object-center"
      />
    </div>
  );
};