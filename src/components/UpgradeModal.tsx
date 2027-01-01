import { useState } from 'react';
import { Check, Crown, ExternalLink, KeyRound, Sparkles, X } from 'lucide-react';
import { COMMERCE_CONFIG } from '../config/commerce';
import { useI18n } from '../i18n/useI18n';

interface UpgradeModalProps {
  open: boolean;
  onClose: () => void;
  isPro: boolean;
  activeSerial: string | null;
  onActivateKey: (key: string) => Promise<{ ok: boolean; error?: string }>;
  onDeactivate: () => void;
}

export function UpgradeModal({
  open,
  onClose,
  isPro,
  activeSerial,
  onActivateKey,
  onDeactivate,
}: UpgradeModalProps) {
  const { locale, t } = useI18n();
  const [keyInput, setKeyInput] = useState('');
  const [statusMsg, setStatusMsg] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [pendingNotice, setPendingNotice] = useState(false);

  if (!open) return null;

  const price = COMMERCE_CONFIG.pricing[locale];

  const handleActivate = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    const res = await onActivateKey(keyInput);
    if (res.ok) {
      setStatusMsg({ type: 'ok', text: t.activationSuccess });
      setKeyInput('');
    } else {
      setStatusMsg({ type: 'err', text: res.error ?? t.invalidKeyFormat });
    }
  };

  const openCheckout = (url: string) => {
    if (!url) {
      setPendingNotice(true);
      return;
    }
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      data-testid="upgrade-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs"
    >
      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl sm:p-8">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute top-5 right-5 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Modal Header */}
        <div className="mb-6 pr-8">
          <div className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">
            <Crown className="h-3.5 w-3.5" />
            <span>{price.label}</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{t.modalTitle}</h2>
          <p className="mt-1 text-sm text-slate-600">{t.modalSubtitle}</p>
        </div>

        {/* Comparison Cards */}
        <div className="mb-6 grid gap-4 sm:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-5">
            <div className="mb-1 text-sm font-bold text-slate-800">{t.freeTierTitle}</div>
            <div className="mb-4 text-2xl font-extrabold text-slate-900">
              {locale === 'zh' ? '¥0' : '$0'}
            </div>
            <ul className="space-y-2 text-xs text-slate-600">
              {t.freeFeatures.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="relative rounded-2xl border-2 border-slate-900 bg-slate-900 p-5 text-white shadow-lg">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-sm font-bold text-amber-300">{t.proTierTitle}</span>
              <Sparkles className="h-4 w-4 text-amber-300" />
            </div>
            <div className="mb-4 flex items-baseline gap-2">
              <span className="text-3xl font-extrabold">{price.current}</span>
              <span className="text-sm text-slate-400 line-through">{price.original}</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-200">
              {t.proFeatures.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Checkout Buttons */}
        {!isPro && (
          <div className="mb-6 space-y-2.5">
            <div className="grid gap-2.5 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => openCheckout(COMMERCE_CONFIG.domesticCheckoutUrl)}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-emerald-700"
              >
                <span>{t.buyDomestic}</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </button>
              {locale === 'zh' ? (
                <button
                  type="button"
                  onClick={() => openCheckout(COMMERCE_CONFIG.xianyuCheckoutUrl)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-amber-600"
                >
                  <span>{t.buyXianyu}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              ) : COMMERCE_CONFIG.overseasCheckoutUrl ? (
                <button
                  type="button"
                  onClick={() => openCheckout(COMMERCE_CONFIG.overseasCheckoutUrl)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <span>{t.buyOverseas}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => openCheckout(COMMERCE_CONFIG.xianyuCheckoutUrl)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-xs font-bold text-white shadow-xs transition hover:bg-blue-700"
                >
                  <span>{t.buyXianyu}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
            <p className="text-center text-[11px] text-slate-500">{price.platformHint}</p>
            {pendingNotice && (
              <div className="rounded-xl bg-amber-50 px-3 py-2 text-center text-xs font-medium text-amber-800">
                {t.checkoutPendingNotice}
              </div>
            )}
          </div>
        )}

        {/* License Activation Form */}
        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <div className="mb-2.5 flex items-center gap-2 text-xs font-bold text-slate-800">
            <KeyRound className="h-4 w-4 text-slate-600" />
            <span>{t.activateSectionTitle}</span>
          </div>

          {isPro ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
              <div className="font-semibold">
                ✓ {t.activeKeyInfo}: <span className="font-mono">{activeSerial ?? 'PRO'}</span>
              </div>
              <button
                type="button"
                onClick={onDeactivate}
                className="font-semibold text-rose-600 hover:underline"
              >
                {t.deactivateButton}
              </button>
            </div>
          ) : (
            <form onSubmit={handleActivate} className="flex flex-col gap-2 sm:flex-row">
              <input
                type="text"
                data-testid="license-key-input"
                value={keyInput}
                onChange={(e) => setKeyInput(e.target.value)}
                placeholder={t.licensePlaceholder}
                className="flex-1 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 font-mono text-xs text-slate-800 focus:border-blue-600 focus:outline-none"
              />
              <button
                type="submit"
                data-testid="activate-license-btn"
                className="rounded-xl bg-slate-900 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-slate-800"
              >
                {t.activateButton}
              </button>
            </form>
          )}

          {statusMsg && (
            <p
              data-testid="license-status-msg"
              className={`mt-2 text-xs font-semibold ${
                statusMsg.type === 'ok' ? 'text-emerald-700' : 'text-rose-600'
              }`}
            >
              {statusMsg.text}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
