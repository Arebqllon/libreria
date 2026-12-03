'use client';

import React from 'react';

interface ReaderTwoColumnsProps {
  paragraphs: string[];
}

export function ReaderTwoColumns({ paragraphs }: ReaderTwoColumnsProps) {
  const midpoint = Math.ceil(paragraphs.length / 2);
  const leftParagraphs = paragraphs.slice(0, midpoint);
  const rightParagraphs = paragraphs.slice(midpoint);

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
      <div className="reader-scroll max-h-[58vh] overflow-y-auto rounded-3xl border border-pink-200/15 bg-black/40 p-6 shadow-inner backdrop-blur-md">
        <div className="reader-prose space-y-4 text-rose-50/95">
          {leftParagraphs.map((paragraph, index) => (
            <p
              key={`left-${index}`}
              className={
                index === 0
                  ? 'first-letter:float-left first-letter:mr-2.5 first-letter:font-serif first-letter:text-4xl first-letter:font-medium first-letter:leading-none first-letter:text-pink-300'
                  : undefined
              }
            >
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      <div className="reader-scroll max-h-[58vh] overflow-y-auto rounded-3xl border border-pink-200/15 bg-black/40 p-6 shadow-inner backdrop-blur-md">
        <div className="reader-prose space-y-4 text-rose-50/95">
          {rightParagraphs.map((paragraph, index) => (
            <p key={`right-${index}`}>{paragraph}</p>
          ))}
        </div>
      </div>
    </div>
  );
}