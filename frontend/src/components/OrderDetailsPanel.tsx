import { useOrderDetail } from '../hooks/useOrderDetail';
import { formatCurrency, formatDate } from '../utils/format';

interface OrderDetailsPanelProps {
  orderId: number;
  onClose: () => void;
}

export function OrderDetailsPanel({ orderId, onClose }: OrderDetailsPanelProps) {
  const { data, loading, error, retry } = useOrderDetail(orderId);
  // useAsync keeps the previous data while loading; only show data for this order.
  const order = data && data.id === orderId ? data : undefined;

  return (
    <aside className="order-panel" aria-label="Order details">
      <div className="order-panel-header">
        <h2>Order #{orderId}</h2>
        <button onClick={onClose}>Close</button>
      </div>
      {loading && <p>Loading order…</p>}
      {!loading && error && (
        <div role="alert">
          <p>Failed to load order: {error}</p>
          <button onClick={retry}>Retry</button>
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
