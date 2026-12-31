import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { I18nProvider, useI18n } from './i18n/useI18n';
import { STARTER_DECKS, StarterDeck } from './config/starters';
import { getTemplateById } from './config/templates';
import { parseDeck } from './lib/markdown';
import {
  clearStoredLicenseKey,
  loadStoredLicenseKey,
  saveStoredLicenseKey,
  verifyLicenseKey,
} from './lib/license';
import {
  exportSingleSlidePng,
  exportSlidesAsPdf,
  exportSlidesAsZip,
} from './lib/exporter';
import { CardSettings } from './types/studio';
import { SUITE_TOOLS, ToolId, parseToolFromHash } from './types/suite';
import { Header } from './components/Header';
import { EditorPanel } from './components/EditorPanel';
import { CanvasPreview } from './components/CanvasPreview';
import { InspectorPanel } from './components/InspectorPanel';
import { CardRenderer } from './components/CardRenderer';
import { UpgradeModal } from './components/UpgradeModal';
import { LandingFooter } from './components/LandingFooter';
import { ShotStudio } from './components/tools/ShotStudio';
import { ResumeStudio } from './components/tools/ResumeStudio';
import { InvoiceStudio } from './components/tools/InvoiceStudio';

function StudioWorkspace() {
  const { locale, t } = useI18n();
  const initialStarter = STARTER_DECKS[0];

  const [activeTool, setActiveTool] = useState<ToolId>(() =>
    parseToolFromHash(window.location.hash)
  );
  const [markdown, setMarkdown] = useState<string>(() => initialStarter.content[locale]);
  const [activeSlideIndex, setActiveSlideIndex] = useState(0);
  const [settings, setSettings] = useState<CardSettings>(() => ({
    templateId: initialStarter.templateId,
    ratioId: locale === 'zh' ? '3:4' : '4:5',
    fontPreset: 'sans',
    fontScale: 1,
    paddingScale: 1,
    showPageNumbers: true,
    showHeaderBadge: true,
    headerBadgeText: '',
    grainOverlay: false,
    customOuterBg: '',
    hideWatermark: false,
    creatorName: '',
    creatorHandle: '',
    creatorAvatar: '',
  }));

  const [isPro, setIsPro] = useState(false);
  const [activeSerial, setActiveSerial] = useState<string | null>(null);
  const [upgradeOpen, setUpgradeOpen] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [exportRenderIdx, setExportRenderIdx] = useState<number>(0);

  const exportRef = useRef<HTMLDivElement>(null);

  // Sync tool with URL hash & document title
  useEffect(() => {
    const onHashChange = () => {
      setActiveTool(parseToolFromHash(window.location.hash));
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const meta = SUITE_TOOLS.find((x) => x.id === activeTool) ?? SUITE_TOOLS[0];
    document.title = meta.title[locale];
  }, [activeTool, locale]);

  const handleSelectTool = (id: ToolId) => {
    setActiveTool(id);
    const targetHash = `#/${id}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  };

  // Re-verify stored license cryptographically on mount
  useEffect(() => {
    const stored = loadStoredLicenseKey();
    if (!stored) return;
    verifyLicenseKey(stored).then((res) => {
      if (res.valid) {
        setIsPro(true);
        setActiveSerial(res.serial ?? null);
      } else {
        clearStoredLicenseKey();
      }
    });
  }, []);

  const slides = useMemo(() => parseDeck(markdown), [markdown]);

  const safeSlideIndex = Math.min(activeSlideIndex, Math.max(0, slides.length - 1));
  useEffect(() => {
    if (safeSlideIndex !== activeSlideIndex) {
      setActiveSlideIndex(safeSlideIndex);
    }
  }, [safeSlideIndex, activeSlideIndex]);

  const activeTemplate = useMemo(
    () => getTemplateById(settings.templateId),
    [settings.templateId]
  );

  const updateSettings = useCallback((patch: Partial<CardSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleSelectStarter = (starter: StarterDeck) => {
    setMarkdown(starter.content[locale]);
    setActiveSlideIndex(0);
    const tpl = getTemplateById(starter.templateId);
    updateSettings({
      templateId: starter.templateId,
      ratioId: starter.ratio,
      fontPreset: tpl.defaultFont,
    });
  };

  const handleActivateKey = async (rawKey: string): Promise<{ ok: boolean; error?: string }> => {
    const res = await verifyLicenseKey(rawKey);
    if (res.valid) {
      saveStoredLicenseKey(rawKey);
      setIsPro(true);
      setActiveSerial(res.serial ?? null);
      return { ok: true };
    }
    if (res.reason === 'signature') {
      return { ok: false, error: t.invalidKeySignature };
    }
    return { ok: false, error: t.invalidKeyFormat };
  };

  const handleDeactivate = () => {
    clearStoredLicenseKey();
    setIsPro(false);
    setActiveSerial(null);
  };

  const renderSlideForExport = useCallback(async (idx: number): Promise<HTMLElement> => {
    setExportRenderIdx(idx);
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
    );
    if (!exportRef.current) {
      throw new Error('Export container not ready');
    }
    return exportRef.current;
  }, []);

  const handleExportPng = async (pixelRatio: 2 | 3) => {
    try {
      setExportStatus(`${t.exportingProgress}...`);
      const el = await renderSlideForExport(safeSlideIndex);
      await exportSingleSlidePng(el, safeSlideIndex, pixelRatio);
    } finally {
      setExportStatus(null);
    }
  };

  const handleExportZip = async () => {
    try {
      await exportSlidesAsZip(slides.length, renderSlideForExport, 2, (cur, total) => {
        setExportStatus(`${t.exportingProgress} ${cur}/${total}`);
      });
    } finally {
      setExportStatus(null);
    }
  };

  const handleExportPdf = async () => {
    try {
      await exportSlidesAsPdf(slides.length, renderSlideForExport, 2, (cur, total) => {
        setExportStatus(`${t.exportingProgress} ${cur}/${total}`);
      });
    } finally {
      setExportStatus(null);
    }
  };

  const exportSlide = slides[exportRenderIdx] ?? slides[0];

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Header
        activeTool={activeTool}
        onSelectTool={handleSelectTool}
        ratioId={settings.ratioId}
        onChangeRatio={(ratioId) => updateSettings({ ratioId })}
        onSelectStarter={handleSelectStarter}
        isPro={isPro}
        onOpenUpgrade={() => setUpgradeOpen(true)}
      />

      {activeTool === 'cards' && (
        <main className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:flex-none lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] lg:overflow-hidden lg:grid-cols-[380px_minmax(0,1fr)_340px] lg:grid-rows-[minmax(0,1fr)]">
          <EditorPanel
            markdown={markdown}
            onChangeMarkdown={setMarkdown}
            slideCount={slides.length}
            activeSlideIndex={safeSlideIndex}
            onSelectSlide={setActiveSlideIndex}
          />

          <CanvasPreview
            slides={slides}
            activeSlideIndex={safeSlideIndex}
            onSelectSlide={setActiveSlideIndex}
            template={activeTemplate}
            settings={settings}
            isPro={isPro}
          />

          <InspectorPanel
            settings={settings}
            onUpdateSettings={updateSettings}
            activeTemplate={activeTemplate}
            isPro={isPro}
            onOpenUpgrade={() => setUpgradeOpen(true)}
            onExportPng={handleExportPng}
            onExportZip={handleExportZip}
            onExportPdf={handleExportPdf}
            exportStatus={exportStatus}
          />
        </main>
      )}

      {activeTool === 'shot' && (
        <ShotStudio isPro={isPro} onOpenUpgrade={() => setUpgradeOpen(true)} />
      )}

      {activeTool === 'resume' && (
        <ResumeStudio isPro={isPro} onOpenUpgrade={() => setUpgradeOpen(true)} />
      )}

      {activeTool === 'invoice' && (
        <InvoiceStudio isPro={isPro} onOpenUpgrade={() => setUpgradeOpen(true)} />
      )}

      <LandingFooter />

      <UpgradeModal
        open={upgradeOpen}
        onClose={() => setUpgradeOpen(false)}
        isPro={isPro}
        activeSerial={activeSerial}
        onActivateKey={handleActivateKey}
        onDeactivate={handleDeactivate}
      />

      {/* Offscreen 1:1 Export Container for Cards */}
      {activeTool === 'cards' && (
        <div
          aria-hidden="true"
          style={{
            position: 'fixed',
            left: '-99999px',
            top: 0,
            pointerEvents: 'none',
            zIndex: -1,
          }}
        >
          <CardRenderer
            ref={exportRef}
            slide={exportSlide}
            totalSlides={slides.length}
            template={activeTemplate}
            settings={settings}
            isPro={isPro}
            forExport
          />
        </div>
      )}
    </div>
  );
}

export function App() {
  return (
    <I18nProvider>
      <StudioWorkspace />
    </I18nProvider>
  );
}

export default App;
