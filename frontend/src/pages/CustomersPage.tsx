import { fetchCustomers } from '../api/customersApi';
import { useAsync } from '../hooks/useAsync';
import { formatDate } from '../utils/format';

export function CustomersPage() {
  const { data, loading, error } = useAsync(fetchCustomers, []);

  return (
    <section>
      <h1>Customers</h1>
      {loading && <p>Loading customers…</p>}
      {error && <p role="alert">Failed to load customers: {error}</p>}
      {data && (
        <table className="grid">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Country</th>
              <th>Customer since</th>
            </tr>
          </thead>
          <tbody>
            {data.map((c) => (
              <tr key={c.id}>
                <td>{c.name}</td>
                <td>{c.email}</td>
                <td>{c.country}</td>
                <td>{formatDate(c.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
