'use client';

import React from 'react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { OnlineReaderSection } from '@/components/organisms/OnlineReaderSection';

export default function LecturaOnlinePage() {
  return (
    <BookstoreTemplate>
      <OnlineReaderSection />
    </BookstoreTemplate>
  );
}