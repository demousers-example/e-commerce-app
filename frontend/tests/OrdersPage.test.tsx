import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OrdersPage } from '../src/pages/OrdersPage';
import type { Order } from '../src/types';

const makeOrder = (id: number, name: string): Order => ({
  id,
  customerId: 1,
  customerName: name,
  status: 'shipped',
  total: 42.5,
  itemCount: 2,
  createdAt: '2024-02-01T10:00:00.000Z',
});

function mockFetch(orders: Order[], totalPages = 3) {
  const fn = vi.fn().mockImplementation(async (url: string) => {
    const page = Number(new URL(url, 'http://x').searchParams.get('page') ?? 1);
    return {
      ok: true,
      json: async () => ({ data: orders, page, pageSize: 10, total: 25, totalPages }),
    };
  });
  vi.stubGlobal('fetch', fn);
  return fn;
}

afterEach(() => vi.unstubAllGlobals());

describe('OrdersPage', () => {
  it('loads orders from GET /orders and renders them', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    expect(await screen.findByText('Ava Smith')).toBeInTheDocument();
    expect(fetchMock.mock.calls[0][0]).toContain('/orders?');
    expect(fetchMock.mock.calls.every(([u]) => !/\/orders\/\d/.test(u))).toBe(true);
  });

  it('requests the next page', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.click(screen.getByRole('button', { name: 'Next' }));
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('page=2'));
  });

  it('sorts when a column header is clicked', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.click(screen.getByRole('button', { name: /Total/ }));
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toMatch(/sortBy=total&sortDir=asc/));
  });

  it('filters by status', async () => {
    const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
    render(<OrdersPage />);
    await screen.findByText('Ava Smith');
    await userEvent.selectOptions(screen.getByLabelText('Status'), 'delivered');
    await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('status=delivered'));
  });
});
