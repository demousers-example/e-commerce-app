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
    expect(fetchMock.mock.calls.every(([u]) => !/\/orders\/\d/.test(u))).toBe(true); // no detail call until selected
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
    const detail = { ...makeOrder(1, 'Ava Smith'), customerEmail: 'ava@example.com' };

    function mockWithDetail(detailImpl?: (url: string) => Promise<unknown>) {
      const fn = vi.fn().mockImplementation(async (url: string) => {
        if (/\/orders\/\d/.test(url)) {
          if (detailImpl) return detailImpl(url);
          return { ok: true, json: async () => detail };
        }
        return { ok: true, json: async () => ({ data: [makeOrder(1, 'Ava Smith')], page: 1, pageSize: 10, total: 25, totalPages: 3 }) };
      });
      vi.stubGlobal('fetch', fn);
      return fn;
    }
    const listCalls = (fn: ReturnType<typeof vi.fn>) => fn.mock.calls.filter(([u]) => !/\/orders\/\d/.test(u)).length;

    it('shows details on click without reloading the list', async () => {
      const fn = mockWithDetail();
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
      expect(fn.mock.calls.some(([u]) => /\/orders\/1$/.test(u))).toBe(true);
      expect(listCalls(fn)).toBe(1);
      expect(screen.getByRole('row', { selected: true })).toBeInTheDocument();
    });

    it('selects with keyboard and closes with Esc', async () => {
      mockWithDetail();
      render(<OrdersPage />);
      await screen.findByText('Ava Smith');
      screen.getByText('Ava Smith').closest('tr')!.focus();
      await userEvent.keyboard('{Enter}');
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
      await userEvent.keyboard('{Escape}');
      expect(screen.queryByLabelText('Order details')).not.toBeInTheDocument();
    });

    it('closes with the Close button', async () => {
      mockWithDetail();
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      await userEvent.click(await screen.findByRole('button', { name: 'Close' }));
      expect(screen.queryByLabelText('Order details')).not.toBeInTheDocument();
    });

    it('shows loading state', async () => {
      mockWithDetail(() => new Promise(() => {}));
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      expect(screen.getByText('Loading order details…')).toBeInTheDocument();
    });

    it('shows error and retries', async () => {
      let n = 0;
      mockWithDetail(async () =>
        n++ === 0 ? { ok: false, status: 404, statusText: 'Not Found', json: async () => ({ error: 'Order 1 not found' }) } : { ok: true, json: async () => detail },
      );
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      expect(await screen.findByRole('alert')).toBeInTheDocument();
      await userEvent.click(screen.getByRole('button', { name: 'Retry' }));
      expect(await screen.findByText('ava@example.com')).toBeInTheDocument();
    });

    it('keeps the panel open when paging', async () => {
      mockWithDetail();
      render(<OrdersPage />);
      await userEvent.click(await screen.findByText('Ava Smith'));
      await screen.findByText('ava@example.com');
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByLabelText('Order details')).toBeInTheDocument();
    });
  });
});
