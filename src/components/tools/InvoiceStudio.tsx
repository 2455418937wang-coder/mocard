import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FileText, Lock, Plus, Sparkles, Trash2, Upload } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import {
  CURRENCIES,
  CurrencyCode,
  DEFAULT_INVOICE_EN,
  DEFAULT_INVOICE_ZH,
  InvoiceData,
  calculateInvoiceTotals,
  formatMoney,
} from '../../lib/invoice';
import { exportA4ElementToPdf } from '../../lib/exporter';

interface InvoiceStudioProps {
  isPro: boolean;
  onOpenUpgrade: () => void;
}

export function InvoiceStudio({ isPro, onOpenUpgrade }: InvoiceStudioProps) {
  const { locale } = useI18n();
  const [data, setData] = useState<InvoiceData>(() =>
    locale === 'zh' ? DEFAULT_INVOICE_ZH : DEFAULT_INVOICE_EN
  );
  const [theme, setTheme] = useState<'minimal' | 'executive'>('minimal');
  const [exporting, setExporting] = useState(false);

  const previewWrapRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.62);

  const totals = useMemo(
    () => calculateInvoiceTotals(data.items, data.taxRate, data.discount),
    [data.items, data.taxRate, data.discount]
  );

  const proLocked = theme === 'executive' && !isPro;

  useEffect(() => {
    const el = previewWrapRef.current;
    if (!el) return;
    const update = () => {
      const availW = Math.max(280, el.clientWidth - 36);
      const availH = Math.max(340, el.clientHeight - 36);
      const next = Math.min(0.95, availW / 794, availH / 1123);
      setScale(Math.max(0.32, Number(next.toFixed(3))));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setData((prev) => ({ ...prev, logoDataUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleExportPdf = async () => {
    if (proLocked) {
      onOpenUpgrade();
      return;
    }
    if (!exportRef.current) return;
    try {
      setExporting(true);
      await exportA4ElementToPdf(exportRef.current, `${data.docNumber || 'invoice'}.pdf`, 2);
    } finally {
      setExporting(false);
    }
  };

  const renderA4Doc = (ref?: React.Ref<HTMLDivElement>) => {
    const isExec = theme === 'executive';
    const docHeading =
      data.docType === 'invoice'
        ? locale === 'zh'
          ? '请款单 · INVOICE'
          : 'INVOICE'
        : locale === 'zh'
          ? '项目报价单 · QUOTATION'
          : 'QUOTATION';

    return (
      <div
        ref={ref}
        data-testid="invoice-a4-root"
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          fontFamily: '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: 'column',
          position: 'relative',
          boxShadow: '0 20px 50px -12px rgba(15, 23, 42, 0.16)',
        }}
      >
        {/* Header */}
        <div
          className="flex items-start justify-between px-12 py-10"
          style={{
            backgroundColor: isExec ? '#0f172a' : '#f8fafc',
            color: isExec ? '#f8fafc' : '#0f172a',
            borderBottom: isExec ? 'none' : '1px solid #e2e8f0',
          }}
        >
          <div className="space-y-2">
            {isPro && data.logoDataUrl && (
              <img src={data.logoDataUrl} alt="Logo" className="mb-2 h-10 object-contain" />
            )}
            <div className="text-2xl font-extrabold tracking-tight">{docHeading}</div>
            <div className="text-xs opacity-75">#{data.docNumber}</div>
          </div>
          <div className="text-right text-xs space-y-1">
            <div className="text-sm font-bold">{data.fromName}</div>
            <div className="whitespace-pre-line opacity-75">{data.fromDetails}</div>
          </div>
        </div>

        {/* Client & Dates */}
        <div className="grid grid-cols-2 gap-6 px-12 py-8 border-b border-slate-100">
          <div>
            <div className="mb-1 text-[10px] font-bold tracking-wider text-slate-400 uppercase">
              {locale === 'zh' ? '客户方 · Bill To' : 'Bill To'}
            </div>
            <div className="text-sm font-bold text-slate-900">{data.toName}</div>
            <div className="mt-1 whitespace-pre-line text-xs leading-relaxed text-slate-600">
              {data.toDetails}
            </div>
          </div>
          <div className="text-right text-xs space-y-1.5">
            <div>
              <span className="text-slate-400">{locale === 'zh' ? '开具日期：' : 'Issue Date: '}</span>
              <span className="font-semibold text-slate-800">{data.issueDate}</span>
            </div>
            <div>
              <span className="text-slate-400">{locale === 'zh' ? '有效期 / 截止：' : 'Due Date: '}</span>
              <span className="font-semibold text-slate-800">{data.dueDate}</span>
            </div>
            <div>
              <span className="text-slate-400">{locale === 'zh' ? '结算币种：' : 'Currency: '}</span>
              <span className="font-semibold text-slate-800">{data.currency}</span>
            </div>
          </div>
        </div>

        {/* Line Items */}
        <div className="flex-1 px-12 py-6">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b-2 border-slate-900 text-[11px] font-bold tracking-wider text-slate-500 uppercase">
                <th className="py-2.5">{locale === 'zh' ? '服务 / 交付明细' : 'Description'}</th>
                <th className="py-2.5 text-right">{locale === 'zh' ? '数量' : 'Qty'}</th>
                <th className="py-2.5 text-right">{locale === 'zh' ? '单价' : 'Price'}</th>
                <th className="py-2.5 text-right">{locale === 'zh' ? '小计' : 'Amount'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.items.map((item) => (
                <tr key={item.id}>
                  <td className="py-3.5 pr-4 font-medium text-slate-800">{item.description}</td>
                  <td className="py-3.5 text-right tabular-nums text-slate-600">{item.quantity}</td>
                  <td className="py-3.5 text-right tabular-nums text-slate-600">
                    {formatMoney(item.unitPrice, data.currency)}
                  </td>
                  <td className="py-3.5 text-right font-semibold tabular-nums text-slate-900">
                    {formatMoney(item.quantity * item.unitPrice, data.currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Totals Box */}
          <div className="mt-8 flex justify-end">
            <div className="w-64 space-y-2 text-xs">
              <div className="flex justify-between text-slate-600">
                <span>{locale === 'zh' ? '小计 Subtotal' : 'Subtotal'}</span>
                <span className="tabular-nums">{formatMoney(totals.subtotal, data.currency)}</span>
              </div>
              {totals.discountAmount > 0 && (
                <div className="flex justify-between text-emerald-700">
                  <span>{locale === 'zh' ? '折扣 Discount' : 'Discount'}</span>
                  <span className="tabular-nums">-{formatMoney(totals.discountAmount, data.currency)}</span>
                </div>
              )}
              {data.taxRate > 0 && (
                <div className="flex justify-between text-slate-600">
                  <span>
                    {locale === 'zh' ? `税费 (${data.taxRate}%)` : `Tax (${data.taxRate}%)`}
                  </span>
                  <span className="tabular-nums">{formatMoney(totals.taxAmount, data.currency)}</span>
                </div>
              )}
              <div className="flex justify-between border-t-2 border-slate-900 pt-2.5 text-base font-extrabold text-slate-900">
                <span>{locale === 'zh' ? '合计 Total' : 'Total'}</span>
                <span className="tabular-nums">{formatMoney(totals.total, data.currency)}</span>
              </div>
            </div>
          </div>

          {data.notes && (
            <div className="mt-10 rounded-xl bg-slate-50 p-4 text-xs leading-relaxed text-slate-600">
              <div className="mb-1 font-bold text-slate-800">
                {locale === 'zh' ? '备注与收款说明' : 'Notes & Payment Terms'}
              </div>
              <div className="whitespace-pre-line">{data.notes}</div>
            </div>
          )}
        </div>

        {!isPro && (
          <div className="px-12 pb-6 text-right text-[10px] text-slate-400">
            Generated with MoCard Studio
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:flex-none lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] lg:overflow-hidden lg:grid-cols-[410px_minmax(0,1fr)_290px] lg:grid-rows-[minmax(0,1fr)]">
      {/* Left Editor */}
      <section className="flex h-full min-h-0 flex-col overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-3.5">
        <div className="flex items-center justify-between">
          <div className="flex gap-1.5">
            {(['quote', 'invoice'] as const).map((dt) => (
              <button
                key={dt}
                type="button"
                onClick={() => setData((prev) => ({ ...prev, docType: dt }))}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold ${
                  data.docType === dt ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'
                }`}
              >
                {dt === 'quote'
                  ? locale === 'zh'
                    ? '报价单'
                    : 'Quote'
                  : locale === 'zh'
                    ? '请款单'
                    : 'Invoice'}
              </button>
            ))}
          </div>

          <select
            value={data.currency}
            onChange={(e) => setData((prev) => ({ ...prev, currency: e.target.value as CurrencyCode }))}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs font-semibold text-slate-700"
          >
            {(Object.keys(CURRENCIES) as CurrencyCode[]).map((c) => (
              <option key={c} value={c}>
                {CURRENCIES[c].label}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <input
            type="text"
            value={data.docNumber}
            onChange={(e) => setData((prev) => ({ ...prev, docNumber: e.target.value }))}
            placeholder="No."
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="date"
            value={data.issueDate}
            onChange={(e) => setData((prev) => ({ ...prev, issueDate: e.target.value }))}
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
          />
          <input
            type="date"
            value={data.dueDate}
            onChange={(e) => setData((prev) => ({ ...prev, dueDate: e.target.value }))}
            className="rounded-lg border border-slate-200 px-2 py-1.5 text-xs"
          />
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <input
              type="text"
              value={data.fromName}
              onChange={(e) => setData((prev) => ({ ...prev, fromName: e.target.value }))}
              placeholder={locale === 'zh' ? '收款方名称' : 'From Name'}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
            />
            <textarea
              rows={2}
              value={data.fromDetails}
              onChange={(e) => setData((prev) => ({ ...prev, fromDetails: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 p-2 text-xs"
            />
          </div>
          <div className="space-y-1.5">
            <input
              type="text"
              value={data.toName}
              onChange={(e) => setData((prev) => ({ ...prev, toName: e.target.value }))}
              placeholder={locale === 'zh' ? '客户方名称' : 'Client Name'}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold"
            />
            <textarea
              rows={2}
              value={data.toDetails}
              onChange={(e) => setData((prev) => ({ ...prev, toDetails: e.target.value }))}
              className="w-full rounded-lg border border-slate-200 p-2 text-xs"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700">
              {locale === 'zh' ? '明细条目' : 'Line Items'}
            </span>
            <button
              type="button"
              onClick={() =>
                setData((prev) => ({
                  ...prev,
                  items: [
                    ...prev.items,
                    { id: String(Date.now()), description: 'New Item', quantity: 1, unitPrice: 100 },
                  ],
                }))
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
            >
              <Plus className="h-3 w-3" />
              {locale === 'zh' ? '新增一行' : 'Add Item'}
            </button>
          </div>

          {data.items.map((item, idx) => (
            <div key={item.id} className="grid grid-cols-[1fr_56px_76px_24px] items-center gap-1.5">
              <input
                type="text"
                value={item.description}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, description: e.target.value };
                  setData((prev) => ({ ...prev, items: next }));
                }}
                className="rounded border border-slate-200 px-2 py-1 text-xs"
              />
              <input
                type="number"
                min={0}
                value={item.quantity}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, quantity: Number(e.target.value) };
                  setData((prev) => ({ ...prev, items: next }));
                }}
                className="rounded border border-slate-200 px-2 py-1 text-right text-xs"
              />
              <input
                type="number"
                min={0}
                value={item.unitPrice}
                onChange={(e) => {
                  const next = [...data.items];
                  next[idx] = { ...item, unitPrice: Number(e.target.value) };
                  setData((prev) => ({ ...prev, items: next }));
                }}
                className="rounded border border-slate-200 px-2 py-1 text-right text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setData((prev) => ({
                    ...prev,
                    items: prev.items.filter((x) => x.id !== item.id),
                  }))
                }
                className="text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {locale === 'zh' ? '税率 (%)' : 'Tax Rate (%)'}
            </label>
            <input
              type="number"
              min={0}
              step={0.5}
              value={data.taxRate}
              onChange={(e) => setData((prev) => ({ ...prev, taxRate: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-semibold text-slate-600">
              {locale === 'zh' ? '折扣金额' : 'Discount'}
            </label>
            <input
              type="number"
              min={0}
              value={data.discount}
              onChange={(e) => setData((prev) => ({ ...prev, discount: Number(e.target.value) }))}
              className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            {locale === 'zh' ? '付款方式 / 备注' : 'Payment Notes'}
          </label>
          <textarea
            rows={2}
            value={data.notes}
            onChange={(e) => setData((prev) => ({ ...prev, notes: e.target.value }))}
            className="w-full rounded-lg border border-slate-200 p-2 text-xs"
          />
        </div>
      </section>

      {/* Center A4 Preview */}
      <section className="studio-dot-bg relative flex h-full min-h-[480px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-200/90 p-4 lg:min-h-0">
        <div className="flex w-full items-center justify-between text-xs text-slate-500">
          <span className="rounded-full bg-white/90 px-2.5 py-1 font-medium text-slate-600 shadow-2xs">
            A4 · {formatMoney(totals.total, data.currency)}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium">
            {Math.round(scale * 100)}%
          </span>
        </div>

        <div ref={previewWrapRef} className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          <div style={{ width: `${Math.round(794 * scale)}px`, height: `${Math.round(1123 * scale)}px` }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: '794px' }}>
              {renderA4Doc()}
            </div>
          </div>
        </div>
      </section>

      {/* Right Theme & Export */}
      <aside className="flex h-full min-h-0 flex-col justify-between overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-bold tracking-wide text-slate-800 uppercase">
              {locale === 'zh' ? '单据主题风格' : 'Document Theme'}
            </label>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => setTheme('minimal')}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                  theme === 'minimal' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200'
                }`}
              >
                <span>{locale === 'zh' ? '极简商务白 (免费)' : 'Clean Minimal (Free)'}</span>
              </button>
              <button
                type="button"
                onClick={() => setTheme('executive')}
                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold ${
                  theme === 'executive' ? 'border-blue-600 bg-blue-50 text-blue-700' : 'border-slate-200'
                }`}
              >
                <span>{locale === 'zh' ? '黑金顶栏商务风' : 'Executive Dark Header'}</span>
                {!isPro && <Lock className="h-3.5 w-3.5 text-amber-500" />}
              </button>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>{locale === 'zh' ? '自定义品牌 Logo' : 'Custom Brand Logo'}</span>
              {!isPro && <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">PRO</span>}
            </div>
            <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
              <Upload className="h-3.5 w-3.5" />
              <span>{locale === 'zh' ? '上传 Logo' : 'Upload Logo'}</span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  if (!isPro) {
                    e.preventDefault();
                    onOpenUpgrade();
                    return;
                  }
                  handleLogoUpload(e);
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>

        <div className="mt-4 space-y-2 border-t border-slate-100 pt-4">
          {proLocked && (
            <button
              type="button"
              onClick={onOpenUpgrade}
              className="flex w-full items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-left text-[11px] font-medium text-amber-800 ring-1 ring-amber-200"
            >
              <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
              <span>
                {locale === 'zh' ? '当前为 Pro 主题，升级后导出 PDF' : 'Pro theme — unlock to export PDF'}
              </span>
            </button>
          )}
          <button
            type="button"
            data-testid="invoice-export-pdf"
            disabled={exporting}
            onClick={handleExportPdf}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>{locale === 'zh' ? '导出 A4 PDF 报价单/发票' : 'Export A4 PDF'}</span>
          </button>
        </div>
      </aside>

      {/* Offscreen 1:1 Export Container */}
      <div aria-hidden="true" style={{ position: 'fixed', left: '-99999px', top: 0, pointerEvents: 'none' }}>
        {renderA4Doc(exportRef)}
      </div>
    </div>
  );
}
