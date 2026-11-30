import { describe, expect, it } from 'vitest';
import { formatCurrency, formatDate } from '../src/utils/format';

describe('format', () => {
  it('formats currency', () => expect(formatCurrency(1234.5)).toBe('$1,234.50'));
  it('formats dates in UTC', () => expect(formatDate('2024-02-01T10:00:00.000Z')).toBe('Feb 1, 2024'));
});
