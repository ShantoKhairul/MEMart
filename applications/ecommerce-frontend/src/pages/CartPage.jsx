import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Loader2, ShoppingCart, Banknote, Package } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { formatPrice, getErrorMessage } from '../utils/helpers';
import { DELIVERY_AREAS } from '../utils/delivery';

// Replace these with your real Send Money numbers
const PAYMENT_NUMBERS = {
  BKASH: { label: 'bKash', number: '01707717400' },
  NAGAD: { label: 'Nagad', number: '01707717400' },
};

export default function CartPage() {
  const { items, totalPrice, loading, removeFromCart, refreshCart } = useCart();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [customer, setCustomer] = useState({ customerName: user?.name ?? '', phone: '', address: '' });
  const update = (field) => (e) => {
    setCustomer({ ...customer, [field]: e.target.value });
    setError('');
  };
  const [removingId, setRemovingId] = useState(null);
  const [checkingOut, setCheckingOut] = useState(null); // null | 'COD' | 'BKASH' | 'NAGAD'
  const [error, setError] = useState('');
  const [showManual, setShowManual] = useState(false);
  const [manualMethod, setManualMethod] = useState('BKASH');
  const [senderNumber, setSenderNumber] = useState('');
  const [transactionId, setTransactionId] = useState('');
  const [deliveryArea, setDeliveryArea] = useState(''); // customer must choose

  const area = DELIVERY_AREAS[deliveryArea];
  const grandTotal = totalPrice + (area?.charge ?? 0);

  const busy = removingId !== null || checkingOut !== null;

  const handleRemove = async (productId) => {
    setError('');
    setRemovingId(productId);
    try {
      await removeFromCart(productId);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setRemovingId(null);
    }
  };

  const handleCheckout = async (paymentMethod, details = {}) => {
    if (!area) {
      setError('Please choose your delivery location first.');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    const delivery = {
      customerName: customer.customerName.trim(),
      phone: customer.phone.trim(),
      address: customer.address.trim(),
    };
    let problem = '';
    if (delivery.customerName.length < 2) problem = 'Please enter your name.';
    else if (!/^01[3-9][0-9]{8}$/.test(delivery.phone)) problem = 'Please enter a valid 11-digit phone number.';
    else if (delivery.address.length < 10) problem = 'Please enter your full delivery address.';
    if (problem) {
      setError(problem);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    setError('');
    setCheckingOut(paymentMethod);
    try {
      // The server reads the cart and the real prices itself,
      // so the browser can never choose its own price.
      const { data } = await api.post('/orders/checkout', { paymentMethod, deliveryArea, ...delivery, ...details });

      // The backend has saved the order, deducted stock and emptied the cart
      await refreshCart();
      if (paymentMethod === 'COD') navigate('/order-confirmation', { state: { order: data } });
      else navigate('/orders', { state: { justOrdered: true } });
    } catch (err) {
      // e.g. "Not enough stock for "Phone". Available: 2"
      setError(getErrorMessage(err));
      setCheckingOut(null);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center py-32 text-brand-dark">
        <Loader2 size={36} className="animate-spin" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-24 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 text-slate-400">
          <ShoppingCart size={32} />
        </div>
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-slate-500">Looks like you haven&apos;t added anything yet.</p>
        <Link
          to="/"
          className="mt-6 inline-block rounded-lg bg-brand px-5 py-2.5 font-medium text-white hover:bg-brand-dark"
        >
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Your Cart</h1>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Items */}
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div
              key={item.product._id}
              className="flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-100 text-slate-300 sm:h-20 sm:w-20">
                <Package size={28} />
                {item.product.image && (
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    onError={(e) => { e.currentTarget.style.display = 'none'; }}
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h3 className="truncate font-semibold">{item.product.name}</h3>
                <p className="text-sm text-slate-500">{item.product.category}</p>
                <p className="mt-1 text-sm text-slate-600">
                  {formatPrice(item.product.finalPrice ?? item.product.price)} × {item.quantity}
                </p>
              </div>

              <div className="text-right">
                <p className="font-bold">{formatPrice(item.subtotal)}</p>
                <button
                  onClick={() => handleRemove(item.product._id)}
                  disabled={busy}
                  className="mt-2 inline-flex items-center gap-1 text-sm text-red-500 hover:text-red-700 disabled:opacity-40"
                >
                  {removingId === item.product._id ? (
                    <Loader2 size={14} className="animate-spin" />
                  ) : (
                    <Trash2 size={14} />
                  )}
                  Remove
                </button>
              </div>
            </div>
          ))}

          <fieldset disabled={busy} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <h2 className="text-lg font-semibold">Delivery details</h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Your name
                <input value={customer.customerName} onChange={update('customerName')} autoComplete="name" maxLength={80}
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-brand" />
              </label>
              <label className="text-sm font-medium">
                Phone number
                <input type="tel" value={customer.phone} onChange={update('phone')} autoComplete="tel" maxLength={11} placeholder="01XXXXXXXXX"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-brand" />
              </label>
              <label className="text-sm font-medium sm:col-span-2">
                Full delivery address
                <textarea value={customer.address} onChange={update('address')} autoComplete="street-address" rows={3} maxLength={300}
                  placeholder="House, road, area, district"
                  className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-brand" />
              </label>
            </div>
          </fieldset>
        </div>

        {/* Summary */}
        <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="mb-4 text-lg font-semibold">Order summary</h2>

          <div className="flex justify-between text-sm text-slate-600">
            <span>Items ({items.reduce((n, i) => n + i.quantity, 0)})</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <fieldset className="mt-4 space-y-2 text-sm">
            <legend className="mb-2 font-medium">Delivery Location</legend>
            {Object.entries(DELIVERY_AREAS).map(([key, { label, bn, charge }]) => (
              <label key={key} className="flex cursor-pointer items-center gap-2 rounded-lg border border-slate-200 p-2.5">
                <input
                  type="radio"
                  name="deliveryArea"
                  value={key}
                  checked={deliveryArea === key}
                  onChange={() => { setDeliveryArea(key); setError(''); }}
                  disabled={busy}
                  className="accent-[#B76E79]"
                />
                <span className="flex-1">{label} <span lang="bn">({bn})</span></span>
                <span className="font-medium">{formatPrice(charge)}</span>
              </label>
            ))}
          </fieldset>

          <div className="mt-4 flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span>{formatPrice(totalPrice)}</span>
          </div>
          <div className="mt-1 flex justify-between text-sm text-slate-600">
            <span>Delivery Charge</span>
            <span>{area ? formatPrice(area.charge) : 'Choose location'}</span>
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-200 pt-3 text-lg font-bold">
            <span>Grand Total</span>
            <span>{formatPrice(grandTotal)}</span>
          </div>

          <div className="mt-6 space-y-3">
            <button
              onClick={() => handleCheckout('COD')}
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white py-3 font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-60"
            >
              {checkingOut === 'COD' ? <Loader2 size={18} className="animate-spin" /> : <Banknote size={18} />}
              Cash on Delivery
            </button>

            <button
              type="button"
              onClick={() => setShowManual(!showManual)}
              disabled={busy}
              aria-expanded={showManual}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B76E79] py-3 font-medium text-white transition hover:bg-[#9E5863] disabled:opacity-60"
            >
              Pay with bKash / Nagad
            </button>

            {showManual && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleCheckout(manualMethod, { senderNumber, transactionId });
                }}
                className="space-y-3 rounded-xl border border-[#B76E79]/40 bg-[#B76E79]/5 p-4"
              >
                <div className="grid grid-cols-2 gap-2">
                  {Object.entries(PAYMENT_NUMBERS).map(([key, { label }]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setManualMethod(key)}
                      aria-pressed={manualMethod === key}
                      className={`rounded-lg border border-[#B76E79] py-2 text-sm font-medium ${
                        manualMethod === key ? 'bg-[#B76E79] text-white' : 'bg-white text-[#9E5863]'
                      }`}
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <div className="text-sm text-slate-700">
                  <p>
                    Send Money to {PAYMENT_NUMBERS[manualMethod].label} Personal:{' '}
                    <span className="font-bold">{PAYMENT_NUMBERS[manualMethod].number}</span>
                  </p>
                  <p lang="bn" className="mt-1">
                    উপরের নম্বরে Send Money করুন, তারপর আপনার নম্বর ও TrxID লিখুন।
                  </p>
                  <p className="mt-2 text-lg font-bold">Amount: {area ? formatPrice(grandTotal) : 'Choose delivery location first'}</p>
                </div>

                <label className="block text-sm font-medium text-slate-700">
                  Your {PAYMENT_NUMBERS[manualMethod].label} number
                  <input
                    type="tel"
                    inputMode="numeric"
                    required
                    maxLength={11}
                    pattern="01[3-9][0-9]{8}"
                    title="11 digits, for example 01XXXXXXXXX"
                    placeholder="01XXXXXXXXX"
                    value={senderNumber}
                    onChange={(e) => setSenderNumber(e.target.value.replace(/[^0-9]/g, ''))}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal outline-none focus:border-[#B76E79]"
                  />
                </label>

                <label className="block text-sm font-medium text-slate-700">
                  Transaction ID (TrxID)
                  <input
                    type="text"
                    required
                    minLength={8}
                    maxLength={12}
                    pattern="[A-Z0-9]{8,12}"
                    title="8 to 12 letters and numbers"
                    placeholder="9H7G6F5D4S"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value.toUpperCase().trim())}
                    className="mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal uppercase outline-none focus:border-[#B76E79]"
                  />
                </label>

                <button
                  type="submit"
                  disabled={busy}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#B76E79] py-3 font-medium text-white transition hover:bg-[#9E5863] disabled:opacity-60"
                >
                  {checkingOut === manualMethod && <Loader2 size={18} className="animate-spin" />}
                  Confirm Order
                </button>
              </form>
            )}
          </div>

          <p className="mt-4 text-xs text-slate-400">
            Prices and stock are re-checked by the server when you check out.
          </p>
        </div>
      </div>
    </div>
  );
}