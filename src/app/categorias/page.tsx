// src/app/categorias/page.tsx
import React from 'react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { CategoriesSection } from '@/components/organisms/CategoriesSection';
import { FloatingPetalsBackground } from '@/components/atoms/FloatingPetalsBackground';

export default function CategoriasPage() {
  return (
    <BookstoreTemplate>
      <FloatingPetalsBackground count={14} />
      <div className="relative z-10">
        <CategoriesSection />
      </div>
    </BookstoreTemplate>
  );
}