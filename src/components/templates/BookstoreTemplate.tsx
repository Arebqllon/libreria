'use client';

import React from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { useBookstore } from '@/context/BookstoreContext';
import { LibraryAmbientBackground } from '@/components/atoms/LibraryAmbientBackground';
import { Navbar } from '@/components/organisms/Navbar';
import { Footer } from '@/components/organisms/Footer';
import { CartDrawer } from '@/components/organisms/CartDrawer';
import { CheckoutModal } from '@/components/organisms/CheckoutModal';

interface BookstoreTemplateProps {
  children: React.ReactNode;
  showProgressBar?: boolean;
}

export const BookstoreTemplate: React.FC<BookstoreTemplateProps> = ({
  children,
  showProgressBar = true,
}) => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    restDelta: 0.001,
  });

  const { cartItems, clearCart, isCheckoutOpen, setIsCheckoutOpen } =
    useBookstore();

  return (
    <div className="relative min-h-screen bg-[#fbf8f2] text-[#1f1d1b]">
      <LibraryAmbientBackground />

      {showProgressBar && (
        <motion.div
          style={{ scaleX }}
          className="fixed inset-x-0 top-0 z-50 h-1 origin-left bg-[#b4532a]"
        />
      )}

      <div className="relative z-10 flex min-h-screen flex-col">
        <Navbar />

        <main className="flex-1">{children}</main>

        <Footer />
      </div>

      <CartDrawer />

      <CheckoutModal
        isOpen={isCheckoutOpen}
        onClose={() => setIsCheckoutOpen(false)}
        items={cartItems}
        onPaymentSuccess={clearCart}
      />
    </div>
  );
};