import request from 'supertest';
import { beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app';
import { openDatabase } from '../src/db/connection';

let app: ReturnType<typeof createApp>;

beforeAll(() => {
  app = createApp(openDatabase(':memory:'));
});

describe('GET /orders', () => {
  it('returns the first page with defaults', async () => {
    const res = await request(app).get('/orders');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(10);
    expect(res.body).toMatchObject({ page: 1, pageSize: 10, total: 150, totalPages: 15 });
  });

  it('pages results', async () => {
    const res = await request(app).get('/orders?page=2&pageSize=5&sortBy=id&sortDir=asc');
    expect(res.body.data.map((o: { id: number }) => o.id)).toEqual([6, 7, 8, 9, 10]);
  });

  it('sorts by total descending', async () => {
    const res = await request(app).get('/orders?sortBy=total&sortDir=desc&pageSize=20');
    const totals = res.body.data.map((o: { total: number }) => o.total);
    expect(totals).toEqual([...totals].sort((a, b) => b - a));
  });

  it('filters by status', async () => {
    const res = await request(app).get('/orders?status=shipped&pageSize=100');
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { status: string }) => o.status === 'shipped')).toBe(true);
  });

  it('filters by customer name search', async () => {
    const res = await request(app).get('/orders?search=ava&pageSize=100');
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { customerName: string }) => /ava/i.test(o.customerName))).toBe(true);
  });

  it('filters by min and max total', async () => {
    const res = await request(app).get('/orders?minTotal=100&maxTotal=300&pageSize=100');
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { total: number }) => o.total >= 100 && o.total <= 300)).toBe(true);
  });

  it('filters by date range, inclusive of the whole To day', async () => {
    const all = await request(app).get('/orders?pageSize=100&sortBy=createdAt&sortDir=asc');
    const day = all.body.data[0].createdAt.slice(0, 10);
    const res = await request(app).get(`/orders?createdFrom=${day}&createdTo=${day}&pageSize=100`);
    expect(res.body.total).toBeGreaterThan(0);
    expect(res.body.data.every((o: { createdAt: string }) => o.createdAt.startsWith(day))).toBe(true);
  });

  it('combines filters with status and search', async () => {
    const res = await request(app).get('/orders?status=shipped&minTotal=50&createdFrom=2000-01-01&search=a&pageSize=100');
    expect(res.status).toBe(200);
    expect(
      res.body.data.every(
        (o: { status: string; total: number; customerName: string }) =>
          o.status === 'shipped' && o.total >= 50 && /a/i.test(o.customerName),
      ),
    ).toBe(true);
    const none = await request(app).get('/orders?minTotal=99999999');
    expect(none.body).toMatchObject({ total: 0, totalPages: 1, data: [] });
  });

  it.each([
    'createdFrom=nope',
    'createdTo=2024-13-45',
    'createdFrom=2024-02-02&createdTo=2024-02-01',
    'minTotal=-1',
    'maxTotal=abc',
    'minTotal=10&maxTotal=5',
  ])('rejects invalid filter %s', async (qs) => {
    const res = await request(app).get(`/orders?${qs}`);
    expect(res.status).toBe(400);
  });

  it.each(['sortBy=password', 'sortDir=up', 'status=bogus', 'page=0', 'pageSize=1000'])(
    'rejects invalid query %s',
    async (qs) => {
      const res = await request(app).get(`/orders?${qs}`);
      expect(res.status).toBe(400);
    },
  );
});

describe('GET /orders/:id', () => {
  it('returns an order', async () => {
    const res = await request(app).get('/orders/1');
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(1);
    expect(res.body.customerName).toBeTypeOf('string');
  });

  it('returns 404 for unknown order', async () => {
    expect((await request(app).get('/orders/99999')).status).toBe(404);
  });

  it('returns 400 for invalid id', async () => {
    expect((await request(app).get('/orders/abc')).status).toBe(400);
  });
});

describe('GET /customers', () => {
  it('returns all customers', async () => {
    const res = await request(app).get('/customers');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(30);
    expect(res.body.data[0]).toHaveProperty('email');
  });
});
