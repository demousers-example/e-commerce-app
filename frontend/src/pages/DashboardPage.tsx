import { fetchCustomers } from '../api/customersApi';
import { fetchOrders } from '../api/ordersApi';
import { useAsync } from '../hooks/useAsync';
import { formatCurrency } from '../utils/format';

async function loadDashboard() {
  const [orders, customers] = await Promise.all([
    fetchOrders({ page: 1, pageSize: 5, sortBy: 'createdAt', sortDir: 'desc' }),
    fetchCustomers(),
  ]);
  return { totalOrders: orders.total, totalCustomers: customers.length, recent: orders.data };
}

export function DashboardPage() {
  const { data, loading, error } = useAsync(loadDashboard, []);

  return (
    <section>
      <h1>Dashboard</h1>
      {loading && <p>Loading dashboard…</p>}
      {error && <p role="alert">Failed to load dashboard: {error}</p>}
      {data && (
        <>
          <div className="cards">
            <div className="card">
              <h2>Total orders</h2>
              <p className="metric">{data.totalOrders}</p>
            </div>
            <div className="card">
              <h2>Total customers</h2>
              <p className="metric">{data.totalCustomers}</p>
            </div>
          </div>
          <h2>Recent orders</h2>
          <ul>
            {data.recent.map((o) => (
              <li key={o.id}>
                #{o.id} — {o.customerName} — {formatCurrency(o.total)}
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
