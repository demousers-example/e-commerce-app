import { useEffect } from 'react';
import { fetchOrderById } from '../api/ordersApi';
import { useAsync } from '../hooks/useAsync';
import { useState } from 'react';
import { formatCurrency, formatDate } from '../utils/format';

interface OrderDetailsPanelProps {
  orderId: number;
  onClose: () => void;
}

export function OrderDetailsPanel({ orderId, onClose }: OrderDetailsPanelProps) {
  const [attempt, setAttempt] = useState(0);
  const { data, loading, error } = useAsync(() => fetchOrderById(orderId), [orderId, attempt]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [onClose]);

  // useAsync keeps previous data while loading; never show another order's data.
  const order = data && data.id === orderId ? data : undefined;

  return (
    <aside className="details" aria-label="Order details">
      <div className="details-header">
        <h2>Order #{orderId}</h2>
        <button onClick={onClose}>Close</button>
      </div>
      {loading && <p>Loading order details…</p>}
      {!loading && error && (
        <div>
          <p role="alert">Failed to load order: {error}</p>
          <button onClick={() => setAttempt((n) => n + 1)}>Retry</button>
        </div>
      )}
      {!loading && !error && order && (
        <dl>
          <dt>Customer</dt>
          <dd>{order.customerName}</dd>
          <dt>Email</dt>
          <dd>{order.customerEmail}</dd>
          <dt>Total</dt>
          <dd>{formatCurrency(order.total)}</dd>
          <dt>Status</dt>
          <dd>
            <span className={`badge badge-${order.status}`}>{order.status}</span>
          </dd>
          <dt>Created</dt>
          <dd>{formatDate(order.createdAt)}</dd>
        </dl>
      )}
    </aside>
  );
}
