import React, { useState } from 'react';
import {
  Check,
  Crown,
  Download,
  FileArchive,
  FileText,
  Lock,
  Palette,
  Sliders,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CARD_TEMPLATES,
  CardTemplate,
  FONT_STACKS,
  FontPresetId,
} from '../config/templates';
import { CardSettings } from '../types/studio';
import { useI18n } from '../i18n/useI18n';

interface InspectorPanelProps {
  settings: CardSettings;
  onUpdateSettings: (patch: Partial<CardSettings>) => void;
  activeTemplate: CardTemplate;
  isPro: boolean;
  onOpenUpgrade: () => void;
  onExportPng: (pixelRatio: 2 | 3) => void;
  onExportZip: () => void;
  onExportPdf: () => void;
  exportStatus: string | null;
}

const BACKDROP_PRESETS = [
  { label: 'Ocean', value: 'linear-gradient(135deg, #0ea5e9 0%, #2563eb 100%)' },
  { label: 'Sunset', value: 'linear-gradient(135deg, #f97316 0%, #db2777 100%)' },
  { label: 'Forest', value: 'linear-gradient(135deg, #10b981 0%, #065f46 100%)' },
  { label: 'Noir', value: 'linear-gradient(135deg, #18181b 0%, #09090b 100%)' },
  { label: 'Pearl', value: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)' },
];

export function InspectorPanel({
  settings,
  onUpdateSettings,
  activeTemplate,
  isPro,
  onOpenUpgrade,
  onExportPng,
  onExportZip,
  onExportPdf,
  exportStatus,
}: InspectorPanelProps) {
  const { locale, t } = useI18n();
  const [tab, setTab] = useState<'templates' | 'style' | 'brand'>('templates');
  const [tierFilter, setTierFilter] = useState<'all' | 'free' | 'pro'>('all');

  const filteredTemplates = CARD_TEMPLATES.filter((tpl) => {
    if (tierFilter === 'all') return true;
    return tpl.tier === tierFilter;
  });

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateSettings({ creatorAvatar: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const usingProTemplateLocked = activeTemplate.tier === 'pro' && !isPro;

  return (
    <aside className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {/* Tabs */}
      <div className="grid grid-cols-3 border-b border-slate-100 p-1.5">
        <button
          type="button"
          onClick={() => setTab('templates')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'templates'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Palette className="h-3.5 w-3.5" />
          <span>{t.tabTemplates}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('style')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'style'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>{t.tabStyle}</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('brand')}
          className={`flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition ${
            tab === 'brand'
              ? 'bg-slate-900 text-white shadow-2xs'
              : 'text-slate-600 hover:bg-slate-50'
          }`}
        >
          <Crown className="h-3.5 w-3.5" />
          <span>{t.tabBrand}</span>
        </button>
      </div>

      {/* Scrollable Inspector Body */}
      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'templates' && (
          <div className="space-y-3">
            {/* Filter Pills */}
            <div className="flex items-center gap-1.5">
              {(['all', 'free', 'pro'] as const).map((f) => (
                <button
                  key={f}
                  type="button"
                  onClick={() => setTierFilter(f)}
                  className={`rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                    tierFilter === f
                      ? 'bg-slate-900 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {f === 'all' ? t.filterAll : f === 'free' ? t.filterFree : t.filterPro}
                </button>
              ))}
            </div>

            {/* Template Grid */}
            <div className="grid grid-cols-2 gap-2.5">
              {filteredTemplates.map((tpl) => {
                const selected = tpl.id === settings.templateId;
                const locked = tpl.tier === 'pro' && !isPro;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    data-testid={`template-${tpl.id}`}
                    onClick={() =>
                      onUpdateSettings({
                        templateId: tpl.id,
                        fontPreset: tpl.defaultFont,
                      })
                    }
                    className={`group relative flex flex-col overflow-hidden rounded-xl border p-2 text-left transition ${
                      selected
                        ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-600/20'
                        : 'border-slate-200 bg-white hover:border-slate-300'
                    }`}
                  >
                    <div
                      className="mb-2 flex h-12 w-full items-center justify-between rounded-lg p-2"
                      style={{ background: tpl.previewSwatch }}
                    >
                      <span
                        className="h-3 w-8 rounded-xs opacity-90"
                        style={{ backgroundColor: tpl.cardBg }}
                      />
                      {tpl.tier === 'pro' && (
                        <span
                          className={`inline-flex items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9px] font-bold ${
                            locked
                              ? 'bg-slate-900/85 text-amber-300'
                              : 'bg-amber-400 text-slate-950'
                          }`}
                        >
                          {locked ? <Lock className="h-2.5 w-2.5" /> : <Check className="h-2.5 w-2.5" />}
                          PRO
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="truncate text-xs font-semibold text-slate-800">
                        {tpl.name[locale]}
                      </span>
                      {selected && <Check className="h-3.5 w-3.5 shrink-0 text-blue-600" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'style' && (
          <div className="space-y-4">
            {/* Font Family */}
            <div>
              <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                {t.fontFamilyLabel}
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(FONT_STACKS) as FontPresetId[]).map((fid) => (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => onUpdateSettings({ fontPreset: fid })}
                    className={`rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                      settings.fontPreset === fid
                        ? 'border-blue-600 bg-blue-50 text-blue-700'
                        : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {FONT_STACKS[fid].label[locale]}
                  </button>
                ))}
              </div>
            </div>

            {/* Font Scale */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{t.fontScaleLabel}</span>
                <span className="font-mono text-slate-500">{Math.round(settings.fontScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.85}
                max={1.25}
                step={0.05}
                value={settings.fontScale}
                onChange={(e) => onUpdateSettings({ fontScale: Number(e.target.value) })}
                className="w-full accent-slate-900"
              />
            </div>

            {/* Padding Scale */}
            <div>
              <div className="mb-1 flex items-center justify-between text-xs font-semibold text-slate-700">
                <span>{t.paddingLabel}</span>
                <span className="font-mono text-slate-500">{Math.round(settings.paddingScale * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.8}
                max={1.3}
                step={0.05}
                value={settings.paddingScale}
                onChange={(e) => onUpdateSettings({ paddingScale: Number(e.target.value) })}
                className="w-full accent-slate-900"
              />
            </div>

            {/* Toggles */}
            <div className="space-y-2.5 pt-1">
              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs font-medium text-slate-700">
                <span>{t.showPageNumbers}</span>
                <input
                  type="checkbox"
                  checked={settings.showPageNumbers}
                  onChange={(e) => onUpdateSettings({ showPageNumbers: e.target.checked })}
                  className="h-4 w-4 accent-slate-900"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-2.5 text-xs font-medium text-slate-700">
                <span>{t.showHeaderBadge}</span>
                <input
                  type="checkbox"
                  checked={settings.showHeaderBadge}
                  onChange={(e) => onUpdateSettings({ showHeaderBadge: e.target.checked })}
                  className="h-4 w-4 accent-slate-900"
                />
              </label>

              {settings.showHeaderBadge && (
                <input
                  type="text"
                  value={settings.headerBadgeText}
                  onChange={(e) => onUpdateSettings({ headerBadgeText: e.target.value })}
                  placeholder={t.headerBadgePlaceholder}
                  className="w-full rounded-lg border border-slate-200 px-3 py-1.5 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                />
              )}

              {/* Pro Backdrop & Grain */}
              <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700">{t.customBgColor}</span>
                  {!isPro && (
                    <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                      PRO
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {BACKDROP_PRESETS.map((p) => (
                    <button
                      key={p.label}
                      type="button"
                      onClick={() => {
                        if (!isPro) return onOpenUpgrade();
                        onUpdateSettings({ customOuterBg: p.value });
                      }}
                      title={p.label}
                      className={`h-7 w-7 rounded-full border-2 transition ${
                        settings.customOuterBg === p.value
                          ? 'border-blue-600 scale-110'
                          : 'border-white shadow-xs'
                      }`}
                      style={{ background: p.value }}
                    />
                  ))}
                  {settings.customOuterBg && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ customOuterBg: '' })}
                      className="text-[11px] font-medium text-blue-600 hover:underline"
                    >
                      {t.resetCustomBg}
                    </button>
                  )}
                </div>

                <label className="flex cursor-pointer items-center justify-between pt-1 text-xs font-medium text-slate-700">
                  <span>{t.grainOverlay}</span>
                  <input
                    type="checkbox"
                    checked={settings.grainOverlay}
                    onChange={(e) => {
                      if (!isPro) return onOpenUpgrade();
                      onUpdateSettings({ grainOverlay: e.target.checked });
                    }}
                    className="h-4 w-4 accent-slate-900"
                  />
                </label>
              </div>
            </div>
          </div>
        )}

        {tab === 'brand' && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3 text-xs leading-relaxed text-slate-600">
              <div className="mb-1 flex items-center justify-between font-semibold text-slate-800">
                <span>{t.watermarkSectionTitle}</span>
                {!isPro && (
                  <span className="rounded bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                    PRO
                  </span>
                )}
              </div>
              <p>{t.freeWatermarkNote}</p>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3 text-xs font-medium text-slate-700">
              <span>{t.hideWatermarkPro}</span>
              <input
                type="checkbox"
                data-testid="hide-watermark-toggle"
                checked={settings.hideWatermark}
                onChange={(e) => {
                  if (!isPro) return onOpenUpgrade();
                  onUpdateSettings({ hideWatermark: e.target.checked });
                }}
                className="h-4 w-4 accent-slate-900"
              />
            </label>

            {!settings.hideWatermark && (
              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.customCreatorName}
                  </label>
                  <input
                    type="text"
                    data-testid="creator-name-input"
                    value={settings.creatorName}
                    onChange={(e) => {
                      if (!isPro) return onOpenUpgrade();
                      onUpdateSettings({ creatorName: e.target.value });
                    }}
                    placeholder="@MoCardCreator"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-semibold text-slate-700">
                    {t.customCreatorHandle}
                  </label>
                  <input
                    type="text"
                    value={settings.creatorHandle}
                    onChange={(e) => {
                      if (!isPro) return onOpenUpgrade();
                      onUpdateSettings({ creatorHandle: e.target.value });
                    }}
                    placeholder="小红书 / X · 独立开发者"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2">
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50">
                    <Upload className="h-3.5 w-3.5" />
                    <span>{t.uploadAvatar}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        if (!isPro) {
                          e.preventDefault();
                          onOpenUpgrade();
                          return;
                        }
                        handleAvatarUpload(e);
                      }}
                      className="hidden"
                    />
                  </label>
                  {settings.creatorAvatar && (
                    <button
                      type="button"
                      onClick={() => onUpdateSettings({ creatorAvatar: '' })}
                      className="text-xs text-rose-600 hover:underline"
                    >
                      {t.clearAvatar}
                    </button>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Export Footer */}
      <div className="border-t border-slate-100 bg-slate-50/70 p-4 space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold tracking-wide text-slate-700 uppercase">
            {t.exportSectionTitle}
          </span>
          {exportStatus && (
            <span className="text-[11px] font-medium text-blue-600">{exportStatus}</span>
          )}
        </div>

        {usingProTemplateLocked && (
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="flex w-full items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-left text-[11px] font-medium text-amber-800 ring-1 ring-amber-200 hover:bg-amber-100"
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0 text-amber-600" />
            <span>{t.proLockHint}</span>
          </button>
        )}

        <button
          type="button"
          data-testid="export-png-2x"
          disabled={Boolean(exportStatus)}
          onClick={() => {
            if (usingProTemplateLocked) return onOpenUpgrade();
            onExportPng(2);
          }}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xs transition hover:bg-slate-800 disabled:opacity-50"
        >
          <Download className="h-4 w-4" />
          <span>{t.exportCurrentPng2x}</span>
        </button>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            data-testid="export-zip-btn"
            disabled={Boolean(exportStatus)}
            onClick={() => {
              if (!isPro) return onOpenUpgrade();
              onExportZip();
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {!isPro ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : <FileArchive className="h-3.5 w-3.5 text-blue-600" />}
            <span className="truncate">{t.exportBatchZip}</span>
          </button>

          <button
            type="button"
            data-testid="export-pdf-btn"
            disabled={Boolean(exportStatus)}
            onClick={() => {
              if (!isPro) return onOpenUpgrade();
              onExportPdf();
            }}
            className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {!isPro ? <Lock className="h-3.5 w-3.5 text-amber-500" /> : <FileText className="h-3.5 w-3.5 text-rose-600" />}
            <span className="truncate">{t.exportBatchPdf}</span>
          </button>
        </div>

        <button
          type="button"
          data-testid="export-png-3x"
          disabled={Boolean(exportStatus)}
          onClick={() => {
            if (!isPro) return onOpenUpgrade();
            onExportPng(3);
          }}
          className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
        >
          {!isPro && <Lock className="h-3 w-3 text-amber-500" />}
          <span>{t.exportCurrentPng3x}</span>
        </button>
      </div>
    </aside>
  );
}
