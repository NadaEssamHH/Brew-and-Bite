import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useCart } from '../hooks/useCart';
import { CartList, FulfillmentType } from '../components/cart/CartList';
import { CartSummary, TipSelection } from '../components/cart/CartSummary';
import { MenuItem } from '../types/menu';

export const Cart: React.FC = () => {
  const {
    cartItems,
    menuItems = [],
    addToCart,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [fulfillment, setFulfillment] = useState<FulfillmentType>('pickup');
  const [notes, setNotes] = useState<string>('');
  const [tipOption, setTipOption] = useState<TipSelection>(18);
  const [customTip, setCustomTip] = useState<string>('');

  const soldOutIds = useMemo(() => {
    return cartItems
      .filter((item) => {
        const liveProduct = menuItems.find((m) => m.id === item.product.id);
        return liveProduct ? liveProduct.available === false : item.product.available === false;
      })
      .map((item) => item.cartItemId);
  }, [cartItems, menuItems]);

  const activeSubtotal = useMemo(() => {
    return cartItems
      .filter((item) => !soldOutIds.includes(item.cartItemId))
      .reduce((sum, item) => sum + item.totalPrice, 0);
  }, [cartItems, soldOutIds]);

  const activeTax = activeSubtotal * 0.08;

  const tipAmount = useMemo(() => {
    if (tipOption === 'custom') {
      const parsed = parseFloat(customTip);
      return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
    }
    return activeSubtotal * (tipOption / 100);
  }, [tipOption, customTip, activeSubtotal]);

  const totalWithTip = activeSubtotal + activeTax + tipAmount;

  const availableMenuItems = useMemo(
    () => menuItems.filter((m) => m.available !== false),
    [menuItems]
  );

  const recommendedItems = useMemo(
    () => availableMenuItems.slice(0, 4),
    [availableMenuItems]
  );

  const handleSwapItem = (cartItemId: string, replacement: MenuItem) => {
    const existing = cartItems.find((i) => i.cartItemId === cartItemId);
    const qty = existing ? existing.quantity : 1;
    removeFromCart(cartItemId);
    addToCart(replacement, {}, qty);
  };

  const handleAddRecommended = (item: MenuItem) => {
    addToCart(item, {}, 1);
  };

  const handleReviewSoldOut = () => {
    const el = document.getElementById('sold-out-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-stone-200 pb-6">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold font-serif text-stone-900">
            Your Order Cart
          </h1>
          <p className="text-stone-500 text-sm mt-1">
            Review your customized items before advancing to table or takeaway pickup checkout.
          </p>
        </div>

        <Link
          to="/menu"
          className="inline-flex items-center gap-2 text-stone-600 hover:text-amber-700 font-semibold text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Add More Items</span>
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div className="lg:col-span-7">
          <CartList
            items={cartItems}
            soldOutIds={soldOutIds}
            availableMenuItems={availableMenuItems}
            recommendedItems={recommendedItems}
            fulfillment={fulfillment}
            notes={notes}
            onFulfillmentChange={setFulfillment}
            onNotesChange={setNotes}
            onUpdateQuantity={updateQuantity}
            onRemoveItem={removeFromCart}
            onSwapItem={handleSwapItem}
            onAddRecommended={handleAddRecommended}
            onClearCart={clearCart}
          />
        </div>

        <div className="lg:col-span-5">
          <CartSummary
            subtotal={activeSubtotal}
            tax={activeTax}
            tipAmount={tipAmount}
            tipOption={tipOption}
            customTip={customTip}
            totalAmount={totalWithTip}
            disabled={cartItems.length === 0 || soldOutIds.length > 0}
            onSelectTip={setTipOption}
            onCustomTipChange={setCustomTip}
            onReviewSoldOut={handleReviewSoldOut}
            soldOutCount={soldOutIds.length}
          />
        </div>
      </div>
    </div>
  );
};
