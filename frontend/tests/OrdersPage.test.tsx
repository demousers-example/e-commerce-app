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

function mockFetch(orders: Order[], totalPages = 3, detail?: (id: number) => Promise<unknown>) {
  const fn = vi.fn().mockImplementation(async (url: string) => {
    const m = /\/orders\/(\d+)$/.exec(url);
    if (m) {
      if (detail) return detail(Number(m[1]));
      return {
        ok: true,
        json: async () => ({ ...makeOrder(Number(m[1]), 'Ava Smith'), customerEmail: 'ava@example.com' }),
      };
    }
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

  describe('details panel', () => {
    const listCalls = (fn: ReturnType<typeof mockFetch>) => fn.mock.calls.filter(([u]) => /\/orders\?/.test(u)).length;

    it('opens on click and shows details from GET /orders/:id', async () => {
      const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
      render(<OrdersPage />);
      const cell = await screen.findByText('Ava Smith');
      const before = listCalls(fetchMock);
      await userEvent.click(cell);
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
      expect(screen.getByText('$42.50', { selector: 'dd' })).toBeInTheDocument();
      expect(fetchMock.mock.calls.some(([u]) => u.endsWith('/orders/1'))).toBe(true);
      expect(screen.getByRole('row', { selected: true })).toBeInTheDocument();
      expect(listCalls(fetchMock)).toBe(before);
    });

    it('selects with the keyboard', async () => {
      mockFetch([makeOrder(1, 'Ava Smith')]);
      render(<OrdersPage />);
      await screen.findByText('Ava Smith');
      screen.getAllByRole('row')[1].focus();
      await userEvent.keyboard('{Enter}');
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
    });

    it('shows a loading state', async () => {
      mockFetch([makeOrder(1, 'Ava Smith')], 3, () => new Promise(() => {}));
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      expect(screen.getByText('Loading order…')).toBeInTheDocument();
    });

    it('shows an error and retries', async () => {
      let fail = true;
      mockFetch([makeOrder(1, 'Ava Smith')], 3, async () =>
        fail
          ? { ok: false, status: 500, statusText: 'Server Error', json: async () => ({ error: 'boom' }) }
          : { ok: true, json: async () => ({ ...makeOrder(1, 'Ava Smith'), customerEmail: 'ava@example.com' }) },
      );
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      expect(await screen.findByRole('alert')).toBeInTheDocument();
      fail = false;
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
    });

    it('closes with the Close button and Escape', async () => {
      mockFetch([makeOrder(1, 'Ava Smith')]);
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      await screen.findByText('ava@example.com');
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(screen.queryByLabelText('Order details')).not.toBeInTheDocument();
      await userEvent.click(screen.getByText('Ava Smith'));
      await screen.findByText('ava@example.com');
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByLabelText('Order details')).not.toBeInTheDocument();
      expect(screen.queryByRole('row', { selected: true })).not.toBeInTheDocument();
    });

    it('keeps the panel open while paging', async () => {
      const fetchMock = mockFetch([makeOrder(1, 'Ava Smith')]);
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      await screen.findByText('ava@example.com');
      const detailCalls = () => fetchMock.mock.calls.filter(([u]) => /\/orders\/\d/.test(u)).length;
      const before = detailCalls();
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('page=2'));
      expect(screen.getByText('ava@example.com')).toBeInTheDocument();
      expect(detailCalls()).toBe(before);
    });
  });
});
