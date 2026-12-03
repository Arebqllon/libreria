// src/components/molecules/EditorialImageFrame.tsx
'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';

export interface EditorialImageFrameProps {
  src: string;
  alt: string;
  caption?: string;
  fallbackBg?: string;
  isAnimatedGif?: boolean;
  className?: string;
}

export const EditorialImageFrame: React.FC<EditorialImageFrameProps> = ({
  src,
  alt,
  caption,
  fallbackBg = '#ead6c3',
  isAnimatedGif = false,
  className = 'h-64',
}) => {
  const cleanSrc = typeof src === 'string' ? src.trim() : '';
  const [hasError, setHasError] = useState<boolean>(!cleanSrc);

  useEffect(() => {
    setHasError(!cleanSrc);
  }, [cleanSrc]);

  const shouldBypassOptimizer =
    isAnimatedGif ||
    cleanSrc.toLowerCase().endsWith('.gif') ||
    cleanSrc.startsWith('http://') ||
    cleanSrc.startsWith('https://');

  return (
    <figure
      style={{ backgroundColor: fallbackBg }}
      className={`group relative w-full overflow-hidden rounded-3xl border border-[#e6dccb] shadow-xs ${className}`}
    >
      {!hasError && cleanSrc.length > 0 && (
        <Image
          src={cleanSrc}
          alt={alt}
          fill
          unoptimized={shouldBypassOptimizer}
          sizes="(max-width: 768px) 100vw, 33vw"
          onError={() => setHasError(true)}
          className="object-cover object-center transition-transform duration-500 group-hover:scale-[1.03]"
        />
      )}

      {caption && (
        <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-linear-to-t from-[#1f1d1b]/75 via-[#1f1d1b]/35 to-transparent px-4 py-3 text-xs font-semibold text-[#fffdf9]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};

export default EditorialImageFrame;