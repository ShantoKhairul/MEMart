import { Link, Navigate, useLocation } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { formatPrice } from '../utils/helpers';

export default function OrderConfirmationPage() {
  const order = useLocation().state?.order;
  if (!order) return <Navigate to="/orders" replace />;

  return (
    <div className="mx-auto max-w-lg px-4 py-10">
      <div className="rounded-2xl border border-brand/30 bg-white p-6 text-center shadow-sm">
        <CheckCircle2 size={52} className="mx-auto text-emerald-600" />
        <h1 className="mt-3 text-2xl font-bold">Order placed!</h1>
        <p className="mt-1 text-sm text-slate-500">
          Order #{order._id.slice(-8).toUpperCase()} is saved. Keep this number for reference.
        </p>

        <ul className="mt-5 divide-y divide-slate-100 border-y border-slate-100 text-left text-sm">
          {order.items.map((item) => (
            <li key={item._id} className="flex justify-between gap-3 py-2">
              <span>{item.name} × {item.quantity}</span>
              <span className="shrink-0 font-medium">{formatPrice(item.price * item.quantity)}</span>
            </li>
          ))}
          <li className="flex justify-between py-2">
            <span>Delivery charge</span>
            <span className="font-medium">{formatPrice(order.deliveryCharge)}</span>
          </li>
          <li className="flex justify-between py-2 text-base font-bold">
            <span>Total (Cash on Delivery)</span>
            <span>{formatPrice(order.totalAmount)}</span>
          </li>
        </ul>

        <Link to="/" className="mt-5 inline-block text-sm font-medium text-brand-dark hover:underline">Continue shopping</Link>
      </div>
    </div>
  );
}
