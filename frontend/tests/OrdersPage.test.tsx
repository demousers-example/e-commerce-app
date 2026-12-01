import { render, screen, waitFor, within } from '@testing-library/react';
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

  describe('details panel', () => {
    const detail = (id: number) => ({ ...makeOrder(id, 'Ava Smith'), customerEmail: 'ava@example.com' });

    function mockWithDetail(detailImpl: (id: number) => Promise<unknown>) {
      const fn = vi.fn().mockImplementation(async (url: string) => {
        const m = /\/orders\/(\d+)/.exec(url);
        if (m) return detailImpl(Number(m[1]));
        const page = Number(new URL(url, 'http://x').searchParams.get('page') ?? 1);
        return { ok: true, json: async () => ({ data: [makeOrder(1, 'Ava Smith'), makeOrder(2, 'Bo Lee')], page, pageSize: 10, total: 25, totalPages: 3 }) };
      });
      vi.stubGlobal('fetch', fn);
      return fn;
    }
    const okDetail = async (id: number) => ({ ok: true, json: async () => detail(id) });

    it('shows details, marks the row, and closes', async () => {
      let release!: () => void;
      const gate = new Promise<void>((r) => (release = r));
      mockWithDetail(async (id) => {
        await gate;
        return okDetail(id);
      });
      render(<OrdersPage />);
      await screen.findByText('Bo Lee');
      const btn = screen.getByRole('button', { name: 'View order 1' });
      await userEvent.click(btn);
      expect(screen.getByText('Loading order details…')).toBeInTheDocument();
      const panel = screen.getByRole('complementary', { name: 'Order details' });
      release();
      expect(await within(panel).findByText('ava@example.com')).toBeInTheDocument();
      expect(within(panel).getByText('$42.50')).toBeInTheDocument();
      expect(within(panel).getByText('shipped')).toBeInTheDocument();
      expect(within(panel).getByText('Feb 1, 2024')).toBeInTheDocument();
      expect(btn).toHaveAttribute('aria-pressed', 'true');

      await userEvent.click(screen.getByRole('button', { name: 'View order 2' }));
      expect(await within(panel).findByText('Order #2')).toBeInTheDocument();
      expect(btn).toHaveAttribute('aria-pressed', 'false');

      await userEvent.click(within(panel).getByRole('button', { name: 'Close' }));
      expect(screen.queryByRole('complementary')).not.toBeInTheDocument();
      expect(screen.getByRole('button', { name: 'View order 2' })).toHaveAttribute('aria-pressed', 'false');
    });

    it('shows an error alert and keeps Close available', async () => {
      mockWithDetail(async () => ({ ok: false, status: 404, statusText: 'Not Found', json: async () => ({ error: 'Order 1 not found' }) }));
      render(<OrdersPage />);
      await screen.findByText('Bo Lee');
      await userEvent.click(screen.getByRole('button', { name: 'View order 1' }));
      const panel = screen.getByRole('complementary', { name: 'Order details' });
      expect(await within(panel).findByRole('alert')).toBeInTheDocument();
      expect(within(panel).getByRole('button', { name: 'Close' })).toBeInTheDocument();
    });

    it('preserves grid state and does not refetch the list', async () => {
      const fetchMock = mockWithDetail(okDetail);
      render(<OrdersPage />);
      await screen.findByText('Bo Lee');
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toContain('page=2'));
      await screen.findByText('Bo Lee');
      await userEvent.click(screen.getByRole('button', { name: /Total/ }));
      await waitFor(() => expect(fetchMock.mock.calls.at(-1)![0]).toMatch(/sortBy=total/));
      const listCalls = () => fetchMock.mock.calls.filter(([u]) => !/\/orders\/\d/.test(u)).length;
      const before = listCalls();

      await userEvent.click(screen.getByRole('button', { name: 'View order 1' }));
      await screen.findByText('ava@example.com');
      await userEvent.click(screen.getByRole('button', { name: 'Close' }));
      expect(listCalls()).toBe(before);
      expect(screen.getByLabelText('Status')).toHaveValue('');
      expect(screen.getByRole('columnheader', { name: /Total/ })).toHaveAttribute('aria-sort', 'ascending');
    });

    it('keeps the panel open when the page changes', async () => {
      mockWithDetail(okDetail);
      render(<OrdersPage />);
      await screen.findByText('Bo Lee');
      await userEvent.click(screen.getByRole('button', { name: 'View order 1' }));
      await screen.findByText('ava@example.com');
      await userEvent.click(screen.getByRole('button', { name: 'Next' }));
      expect(screen.getByRole('complementary', { name: 'Order details' })).toBeInTheDocument();
    });
  });
});
