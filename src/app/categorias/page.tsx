// src/app/categorias/page.tsx
import React from 'react';
import { BookstoreTemplate } from '@/components/templates/BookstoreTemplate';
import { CategoriesSection } from '@/components/organisms/CategoriesSection';

export default function CategoriasPage() {
  return (
    <BookstoreTemplate>
      <CategoriesSection />
    </BookstoreTemplate>
  );
}