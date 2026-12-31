import { Crown, Languages, Layers, Sparkles } from 'lucide-react';
import { ASPECT_RATIOS, AspectRatioId } from '../config/ratios';
import { STARTER_DECKS, StarterDeck } from '../config/starters';
import { COMMERCE_CONFIG } from '../config/commerce';
import { useI18n } from '../i18n/useI18n';

interface HeaderProps {
  ratioId: AspectRatioId;
  onChangeRatio: (id: AspectRatioId) => void;
  onSelectStarter: (starter: StarterDeck) => void;
  isPro: boolean;
  onOpenUpgrade: () => void;
}

export function Header({
  ratioId,
  onChangeRatio,
  onSelectStarter,
  isPro,
  onOpenUpgrade,
}: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
            <Layers className="h-4.5 w-4.5 text-sky-400" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-base font-bold tracking-tight text-slate-900">
                {COMMERCE_CONFIG.brandName[locale]}
              </span>
              <span className="hidden rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 sm:inline-block">
                LOCAL STUDIO
              </span>
            </div>
            <p className="hidden text-[11px] text-slate-500 md:block">{t.appTagline}</p>
          </div>
        </div>

        {/* Center Controls: Starters & Ratio */}
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={t.startersLabel}
            data-testid="starter-selector"
            defaultValue=""
            onChange={(e) => {
              const found = STARTER_DECKS.find((s) => s.id === e.target.value);
              if (found) onSelectStarter(found);
              e.target.value = '';
            }}
            className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none"
          >
            <option value="" disabled>
              ✦ {t.startersLabel}
            </option>
            {STARTER_DECKS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label[locale]}
              </option>
            ))}
          </select>

          <select
            aria-label={t.ratioLabel}
            data-testid="ratio-selector"
            value={ratioId}
            onChange={(e) => onChangeRatio(e.target.value as AspectRatioId)}
            className="rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition hover:border-slate-300 focus:border-blue-500 focus:outline-none"
          >
            {ASPECT_RATIOS.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label[locale]}
              </option>
            ))}
          </select>
        </div>

        {/* Right Controls: Language & Pro CTA */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            data-testid="lang-toggle"
            onClick={() => setLocale(locale === 'zh' ? 'en' : 'zh')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <Languages className="h-3.5 w-3.5 text-slate-500" />
            <span>{locale === 'zh' ? 'EN' : '中文'}</span>
          </button>

          <button
            type="button"
            data-testid="upgrade-btn"
            onClick={onOpenUpgrade}
            className={
              isPro
                ? 'inline-flex items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-800 shadow-xs transition hover:bg-amber-100'
                : 'inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800'
            }
          >
            {isPro ? (
              <>
                <Crown className="h-3.5 w-3.5 text-amber-600" />
                <span>{t.proActivated}</span>
              </>
            ) : (
              <>
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>{t.upgradePro}</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
