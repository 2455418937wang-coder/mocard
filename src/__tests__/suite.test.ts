import { describe, expect, it } from 'vitest';
import { calculateInvoiceTotals, DEFAULT_INVOICE_EN, DEFAULT_INVOICE_ZH, formatMoney } from '../lib/invoice';
import { DEFAULT_RESUME_EN, DEFAULT_RESUME_ZH } from '../lib/resume';
import { parseToolFromHash } from '../types/suite';

describe('4-in-1 Suite Models & Helpers', () => {
  it('parses tool routes from URL hash with cards fallback', () => {
    expect(parseToolFromHash('')).toBe('cards');
    expect(parseToolFromHash('#/cards')).toBe('cards');
    expect(parseToolFromHash('#/shot')).toBe('shot');
    expect(parseToolFromHash('#/resume')).toBe('resume');
    expect(parseToolFromHash('#/invoice')).toBe('invoice');
    expect(parseToolFromHash('#/unknown')).toBe('cards');
  });

  it('calculates invoice subtotal, discount, tax, and total accurately', () => {
    const res = calculateInvoiceTotals(
      [
        { id: '1', description: 'Design', quantity: 2, unitPrice: 500 },
        { id: '2', description: 'Dev', quantity: 1, unitPrice: 1000 },
      ],
      10,
      200
    );
    expect(res.subtotal).toBe(2000);
    expect(res.discountAmount).toBe(200);
    expect(res.taxAmount).toBe(180);
    expect(res.total).toBe(1980);
  });

  it('clamps excessive discounts so total never becomes negative', () => {
    const res = calculateInvoiceTotals(
      [{ id: '1', description: 'Item', quantity: 1, unitPrice: 100 }],
      6,
      500
    );
    expect(res.subtotal).toBe(100);
    expect(res.discountAmount).toBe(100);
    expect(res.taxAmount).toBe(0);
    expect(res.total).toBe(0);
  });

  it('formats multi-currency money cleanly and provides valid defaults', () => {
    expect(formatMoney(1980.5, 'CNY')).toBe('¥1,980.50');
    expect(formatMoney(2400, 'USD')).toBe('$2,400.00');
    expect(DEFAULT_RESUME_ZH.experiences.length).toBeGreaterThan(0);
    expect(DEFAULT_RESUME_EN.experiences.length).toBeGreaterThan(0);
    expect(DEFAULT_INVOICE_ZH.items.length).toBeGreaterThan(0);
    expect(DEFAULT_INVOICE_EN.items.length).toBeGreaterThan(0);
  });
});
