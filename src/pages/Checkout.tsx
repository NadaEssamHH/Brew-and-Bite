import React from 'react';
import { Link, Navigate } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { CheckoutForm } from '../components/checkout/CheckoutForm';

export const Checkout: React.FC = () => {
  const { cartItems } = useCart();

  if (cartItems.length === 0) {
    return <Navigate to="/cart" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-oat pb-6">
        <h1 className="font-display text-3xl sm:text-4xl text-primary">Checkout</h1>

        <Link
          to="/cart"
          className="inline-flex items-center gap-2 text-cocoa hover:text-secondary font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          <span>Back to cart</span>
        </Link>
      </div>

      <CheckoutForm />
    </div>
  );
};
