import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../hooks/useCart';
import { CustomerInfo } from './CustomerInfo';
import { PickupOptions } from './PickupOptions';
import { CheckoutSummary } from './CheckoutSummary';
import { CustomerInfo as CustomerInfoType, Order, PickupDetails } from '../../types/order';
import { validateCheckout, CheckoutErrors } from './validateCheckout';
import { submitOrder, OrderApiError } from '../../lib/ordersApi';

// Server field names -> form field names
const SERVER_FIELD_MAP: Record<string, keyof CheckoutErrors> = {
  name: 'name',
  phone: 'phone',
  tableNumber: 'tableNumber',
  deliveryAddress: 'address',
  note: 'notes',
};

export const CheckoutForm: React.FC = () => {
  const { cartItems, subtotal, tax, totalAmount, placeOrder } = useCart();
  const navigate = useNavigate();

  const [customerInfo, setCustomerInfo] = useState<CustomerInfoType>({ name: '', phone: '', notes: '' });
  const [pickupDetails, setPickupDetails] = useState<PickupDetails>({ type: 'table', tableNumber: '', address: '' });
  const [errors, setErrors] = useState<CheckoutErrors>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return; // guards against double submit

    const found = validateCheckout(customerInfo, pickupDetails);
    setErrors(found);
    setSubmitError(null);
    if (Object.keys(found).length > 0) {
      const first = Object.keys(found)[0];
      const id = first === 'notes' ? 'notes' : first;
      document.getElementById(id)?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const saved = await submitOrder(cartItems, customerInfo, pickupDetails);
      const order: Order = {
        id: saved.id,
        items: [...cartItems],
        customer: customerInfo,
        pickup: pickupDetails,
        subtotal: saved.subtotal,
        tax: saved.tax,
        totalAmount: saved.totalAmount,
        createdAt: saved.createdAt,
        status: 'pending',
      };
      placeOrder(order); // stores activeOrder + clears cart
      navigate('/confirmation');
    } catch (err) {
      if (err instanceof OrderApiError) {
        const mapped: CheckoutErrors = {};
        Object.entries(err.fields).forEach(([k, msg]) => {
          const key = SERVER_FIELD_MAP[k];
          if (key) mapped[key] = msg;
        });
        setErrors(mapped);
        setSubmitError(err.message);
      } else {
        setSubmitError('Something went wrong placing your order. Please try again.');
      }
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      <div className="lg:col-span-7 space-y-6">
        <PickupOptions pickup={pickupDetails} errors={errors} onChange={setPickupDetails} />
        <CustomerInfo
          info={customerInfo}
          fulfillment={pickupDetails.type}
          errors={errors}
          onChange={setCustomerInfo}
        />
      </div>

      <div className="lg:col-span-5">
        <CheckoutSummary
          items={cartItems}
          pickup={pickupDetails}
          subtotal={subtotal}
          tax={tax}
          totalAmount={totalAmount}
          isSubmitting={isSubmitting}
          submitError={submitError}
        />
      </div>
    </form>
  );
};
