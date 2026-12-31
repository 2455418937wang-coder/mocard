import {
  Crown,
  FileSpreadsheet,
  FileUser,
  Image as ImageIcon,
  Languages,
  Layers,
  Sparkles,
} from 'lucide-react';
import { ASPECT_RATIOS, AspectRatioId } from '../config/ratios';
import { STARTER_DECKS, StarterDeck } from '../config/starters';
import { COMMERCE_CONFIG } from '../config/commerce';
import { useI18n } from '../i18n/useI18n';
import { SUITE_TOOLS, ToolId } from '../types/suite';

interface HeaderProps {
  activeTool: ToolId;
  onSelectTool: (id: ToolId) => void;
  ratioId: AspectRatioId;
  onChangeRatio: (id: AspectRatioId) => void;
  onSelectStarter: (starter: StarterDeck) => void;
  isPro: boolean;
  onOpenUpgrade: () => void;
}

const TOOL_ICONS: Record<ToolId, typeof Layers> = {
  cards: Layers,
  shot: ImageIcon,
  resume: FileUser,
  invoice: FileSpreadsheet,
};

export function Header({
  activeTool,
  onSelectTool,
  ratioId,
  onChangeRatio,
  onSelectStarter,
  isPro,
  onOpenUpgrade,
}: HeaderProps) {
  const { locale, setLocale, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
        {/* Brand + 4-Tool Switcher */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-slate-900 text-white shadow-sm">
              <Layers className="h-4 w-4 text-sky-400" />
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-900">
              {COMMERCE_CONFIG.brandName[locale]}
            </span>
          </div>

          <nav
            aria-label="Creator Suite"
            className="flex items-center gap-1 rounded-xl bg-slate-100 p-1"
          >
            {SUITE_TOOLS.map((tool) => {
              const Icon = TOOL_ICONS[tool.id];
              const active = activeTool === tool.id;
              return (
                <button
                  key={tool.id}
                  type="button"
                  data-testid={`nav-tool-${tool.id}`}
                  onClick={() => onSelectTool(tool.id)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                    active
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-blue-600' : 'text-slate-500'}`} />
                  <span>{tool.label[locale]}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Center Controls (Cards mode only) */}
        {activeTool === 'cards' && (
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
        )}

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
