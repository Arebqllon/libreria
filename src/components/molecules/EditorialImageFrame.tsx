// src/components/molecules/EditorialImageFrame.tsx
'use client';

import React, { useState } from 'react';
import Image from 'next/image';

interface EditorialImageFrameProps {
  src: string;
  alt: string;
  caption?: string;
  fallbackBg?: string;
  className?: string;
  isAnimatedGif?: boolean;
}

export const EditorialImageFrame: React.FC<EditorialImageFrameProps> = ({
  src,
  alt,
  caption,
  fallbackBg = '#ead6c3',
  className = '',
  isAnimatedGif = false,
}) => {
  const [hasError, setHasError] = useState(false);

  return (
    <figure
      style={{ backgroundColor: fallbackBg, position: 'relative' }}
      className={`group relative min-h-55 w-full overflow-hidden rounded-3xl border border-[#dfd5c3] transition-all duration-300 hover:-translate-y-1.5 hover:border-[#b4532a] hover:shadow-xl hover:shadow-[#b4532a]/15 ${className}`}
    >
      {!hasError && (
        <Image
          src={src}
          alt={alt}
          fill
          unoptimized={isAnimatedGif}
          sizes="(max-width: 768px) 100vw, 33vw"
          onError={() => setHasError(true)}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
        />
      )}

      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-linear-to-t from-[#1f1d1b]/35 via-transparent to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-85"
      />

      {caption && (
        <figcaption className="absolute inset-x-3 bottom-3 z-10 rounded-2xl border border-[#e6dccb] bg-[#fffdf9]/95 px-3.5 py-2 text-xs font-semibold text-[#1f1d1b] backdrop-blur-xs transition-all duration-300 group-hover:-translate-y-0.5 group-hover:border-[#b4532a]/40 group-hover:bg-[#fffdf9]">
          {caption}
        </figcaption>
      )}
    </figure>
  );
};