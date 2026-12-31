export type CurrencyCode = 'CNY' | 'USD' | 'EUR' | 'GBP' | 'HKD';

export const CURRENCIES: Record<CurrencyCode, { symbol: string; label: string }> = {
  CNY: { symbol: '¥', label: 'CNY (¥)' },
  USD: { symbol: '$', label: 'USD ($)' },
  EUR: { symbol: '€', label: 'EUR (€)' },
  GBP: { symbol: '£', label: 'GBP (£)' },
  HKD: { symbol: 'HK$', label: 'HKD (HK$)' },
};

export interface InvoiceItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface InvoiceData {
  docType: 'invoice' | 'quote';
  docNumber: string;
  issueDate: string;
  dueDate: string;
  currency: CurrencyCode;
  fromName: string;
  fromDetails: string;
  toName: string;
  toDetails: string;
  items: InvoiceItem[];
  taxRate: number; // percentage, e.g. 6 for 6%
  discount: number; // flat amount in currency
  notes: string;
  logoDataUrl: string;
}

export interface InvoiceTotals {
  subtotal: number;
  taxAmount: number;
  discountAmount: number;
  total: number;
}

function round2(n: number): number {
  return Math.round((n + Number.EPSILON) * 100) / 100;
}

export function calculateInvoiceTotals(
  items: InvoiceItem[],
  taxRate: number,
  discount: number
): InvoiceTotals {
  const safeTaxRate = Math.max(0, Number.isFinite(taxRate) ? taxRate : 0);
  const safeDiscount = Math.max(0, Number.isFinite(discount) ? discount : 0);

  const subtotal = round2(
    items.reduce((sum, item) => {
      const qty = Math.max(0, Number.isFinite(item.quantity) ? item.quantity : 0);
      const price = Math.max(0, Number.isFinite(item.unitPrice) ? item.unitPrice : 0);
      return sum + qty * price;
    }, 0)
  );

  const taxableBase = Math.max(0, subtotal - safeDiscount);
  const taxAmount = round2(taxableBase * (safeTaxRate / 100));
  const total = round2(Math.max(0, taxableBase + taxAmount));

  return {
    subtotal,
    taxAmount,
    discountAmount: round2(Math.min(subtotal, safeDiscount)),
    total,
  };
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  const sym = CURRENCIES[currency].symbol;
  return `${sym}${amount.toLocaleString('en-US', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export const DEFAULT_INVOICE_ZH: InvoiceData = {
  docType: 'quote',
  docNumber: 'QUO-2026-088',
  issueDate: '2026-12-31',
  dueDate: '2027-01-15',
  currency: 'CNY',
  fromName: '墨卡数字工作室 · MoCard Studio',
  fromDetails: '独立设计 & 全栈开发顾问\n上海 · dev@mocard.app',
  toName: '未来科技有限公司',
  toDetails: '产品增长部 · 张经理\n上海市浦东新区张江科学城',
  items: [
    { id: '1', description: '品牌落地页 UI 设计与响应式开发', quantity: 1, unitPrice: 6800 },
    { id: '2', description: '小红书 / 社媒自动化图文模板系统定制', quantity: 2, unitPrice: 1500 },
    { id: '3', description: '上线部署与性能 SEO 优化', quantity: 1, unitPrice: 1200 },
  ],
  taxRate: 6,
  discount: 500,
  notes: '付款方式：支持对公转账 / 支付宝。\n预付 50% 启动项目，验收上线后结清尾款。',
  logoDataUrl: '',
};

export const DEFAULT_INVOICE_EN: InvoiceData = {
  docType: 'invoice',
  docNumber: 'INV-2026-104',
  issueDate: '2026-12-31',
  dueDate: '2027-01-14',
  currency: 'USD',
  fromName: 'Alex Chen Studio',
  fromDetails: 'Independent Product & Frontend Consultant\nhello@alexchen.dev',
  toName: 'Acme SaaS Corp.',
  toDetails: 'Attn: Sarah Jenkins, VP of Product\n548 Market St, San Francisco, CA',
  items: [
    { id: '1', description: 'Interactive Web App UI Architecture & React Implementation', quantity: 1, unitPrice: 2400 },
    { id: '2', description: 'Design System Components & Dark Mode Tokens', quantity: 12, unitPrice: 95 },
    { id: '3', description: 'Playwright E2E Suite & Lighthouse Performance Audit', quantity: 1, unitPrice: 450 },
  ],
  taxRate: 0,
  discount: 150,
  notes: 'Payment via Wire Transfer (ACH) or Wise within 14 days.\nThank you for your business!',
  logoDataUrl: '',
};
