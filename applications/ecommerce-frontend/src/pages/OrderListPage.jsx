import { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';
import api from '../api/axios';
import StatusBadge from '../components/StatusBadge';
import { formatPrice, formatDate, getErrorMessage, PAYMENT_LABELS } from '../utils/helpers';

const ORDER_STATUSES = ['processing', 'shipped', 'delivered', 'cancelled'];

// Admin only (see the route in App.jsx; the API checks this too)
export default function OrderListPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState(null);
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    api
      .get('/orders')
      .then(({ data }) => setOrders(data))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  const handleManualPayment = async (order, action) => {
    const question =
      action === 'verify'
        ? `Did you receive ${formatPrice(order.totalAmount)} with TrxID ${order.transactionId}?`
        : 'Reject this payment? The order will be cancelled and stock restored.';
    if (!window.confirm(question)) return;

    setError('');
    setUpdatingId(order._id);
    try {
      const { data } = await api.put(`/orders/${order._id}/manual-payment`, { action });
      setOrders((prev) =>
        prev.map((o) =>
          o._id === order._id ? { ...o, orderStatus: data.orderStatus, paymentStatus: data.paymentStatus } : o
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  const handleStatusChange = async (order, newStatus) => {
    if (newStatus === order.orderStatus) return;

    // Cancelling is permanent on the backend, so ask first
    if (newStatus === 'cancelled') {
      const refundNote =
        order.paymentMethod === 'STRIPE' && order.paymentStatus === 'paid'
          ? '\n\nThis order was paid by card. You must also refund it in the Stripe dashboard.'
          : '';
      const ok = window.confirm(
        `Cancel this order? Stock will be restored and a cancelled order cannot be changed again.${refundNote}`
      );
      if (!ok) return; // the dropdown is controlled, so it snaps back to the old value
    }

    setError('');
    setUpdatingId(order._id);
    try {
      const { data } = await api.put(`/orders/${order._id}/status`, { orderStatus: newStatus });
      // The response's "user" field is just an id (not populated), so we only copy
      // the two fields that can change and keep the customer's name/email we already have.
      setOrders((prev) =>
        prev.map((o) =>
          o._id === order._id ? { ...o, orderStatus: data.orderStatus, paymentStatus: data.paymentStatus } : o
        )
      );
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setUpdatingId(null);
    }
  };

  // Search by phone or order ID (with or without the #), and filter by status
  const needle = query.trim().replace(/^#/, '').toLowerCase();
  const shown = orders.filter(
    (o) =>
      (!status || o.orderStatus === status) &&
      (!needle || o._id.toLowerCase().endsWith(needle) || o._id.toLowerCase() === needle ||
        o._id.slice(-8).toLowerCase().includes(needle) || (o.phone ?? '').includes(needle))
  );

  if (loading) {
    return (
      <div className="flex justify-center py-20 text-brand-dark">
        <Loader2 size={32} className="animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="mb-6 text-3xl font-bold">Order List</h1>

      <div className="mb-4 flex flex-wrap items-center gap-3">
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search phone or order ID" aria-label="Search phone or order ID"
          className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 outline-none focus:border-brand" />
        <select value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 capitalize">
          <option value="">All statuses</option>
          {ORDER_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <span className="text-sm text-slate-500">{shown.length} order(s)</span>
      </div>

      {error && <div className="mb-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      {shown.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-slate-300 py-20 text-center text-slate-500">
          No orders found.
        </p>
      ) : (
        <div className="space-y-4">
          {shown.map((order) => (
            <div key={order._id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <p className="font-mono text-sm font-semibold">#{order._id.slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-slate-600">
                    {order.user?.name ?? 'Deleted user'}
                    {order.user?.email && <span className="text-slate-400"> · {order.user.email}</span>}
                  </p>
                  <p className="text-xs text-slate-400">{formatDate(order.createdAt)}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <StatusBadge status={order.paymentStatus} label="Payment" />
                  <StatusBadge status={order.orderStatus} label="Order" />
                </div>
              </div>

              <div className="mt-3 rounded-xl bg-cream p-3 text-sm">
                {order.phone ? (
                  <>
                    <p className="font-semibold">{order.customerName}</p>
                    <p><a href={`tel:${order.phone}`} className="font-mono text-brand-dark hover:underline">{order.phone}</a></p>
                    <p className="text-slate-600">{order.address}</p>
                  </>
                ) : (
                  <p className="text-slate-500">No delivery details (order placed before this update)</p>
                )}
              </div>

              <ul className="mt-3 divide-y divide-slate-100 text-sm">
                {order.items.map((i) => (
                  <li key={i._id} className="flex justify-between gap-3 py-1.5">
                    <span>{i.name} × {i.quantity}</span>
                    <span className="shrink-0">{formatPrice(i.price * i.quantity)}</span>
                  </li>
                ))}
              </ul>

              {order.deliveryArea && (
                  <p className="mt-3 text-sm text-slate-600">
                    Delivery ({order.deliveryArea === 'inside_dhaka' ? 'Inside Dhaka' : 'Outside Dhaka'}): {formatPrice(order.deliveryCharge)}
                  </p>
                )}

              {order.transactionId && (
                <div className="mt-3 rounded-xl border border-[#B76E79]/40 bg-[#B76E79]/10 p-3 text-sm">
                  <p className="font-semibold text-[#9E5863]">{PAYMENT_LABELS[order.paymentMethod]} payment</p>
                  <p>Sender: <span className="font-mono font-semibold">{order.senderNumber}</span></p>
                  <p>TrxID: <span className="font-mono font-semibold">{order.transactionId}</span></p>
                  {order.paymentStatus === 'pending' && order.orderStatus !== 'cancelled' && (
                    <div className="mt-2 flex gap-2">
                      <button
                        onClick={() => handleManualPayment(order, 'verify')}
                        disabled={updatingId === order._id}
                        className="rounded-lg bg-[#B76E79] px-3 py-1.5 font-medium text-white hover:bg-[#9E5863] disabled:opacity-60"
                      >
                        Verify Payment
                      </button>
                      <button
                        onClick={() => handleManualPayment(order, 'reject')}
                        disabled={updatingId === order._id}
                        className="rounded-lg border border-red-300 bg-white px-3 py-1.5 font-medium text-red-600 disabled:opacity-60"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              )}

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                <div className="text-sm text-slate-500">
                  {PAYMENT_LABELS[order.paymentMethod]} ·{' '}
                  <span className="text-base font-bold text-slate-900">{formatPrice(order.totalAmount)}</span>
                </div>

                <div className="flex items-center gap-2">
                  {updatingId === order._id && <Loader2 size={16} className="animate-spin text-brand-dark" />}
                  <select
                    value={order.orderStatus}
                    onChange={(e) => handleStatusChange(order, e.target.value)}
                    disabled={updatingId === order._id || order.orderStatus === 'cancelled'}
                    className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm capitalize outline-none focus:border-brand disabled:bg-slate-100 disabled:text-slate-400"
                  >
                    {ORDER_STATUSES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
