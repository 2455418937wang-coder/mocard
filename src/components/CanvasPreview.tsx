import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { ParsedSlide } from '../lib/markdown';
import { CardTemplate } from '../config/templates';
import { getRatioSpec } from '../config/ratios';
import { CardSettings } from '../types/studio';
import { CardRenderer } from './CardRenderer';
import { useI18n } from '../i18n/useI18n';

interface CanvasPreviewProps {
  slides: ParsedSlide[];
  activeSlideIndex: number;
  onSelectSlide: (idx: number) => void;
  template: CardTemplate;
  settings: CardSettings;
  isPro: boolean;
}

export function CanvasPreview({
  slides,
  activeSlideIndex,
  onSelectSlide,
  template,
  settings,
  isPro,
}: CanvasPreviewProps) {
  const { locale, t } = useI18n();
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  const ratio = getRatioSpec(settings.ratioId);
  const currentSlide = slides[activeSlideIndex] ?? slides[0];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const availW = Math.max(240, el.clientWidth - 32);
      const availH = Math.max(240, el.clientHeight - 24);
      const targetH = ratio.designHeight ?? 760;
      const sW = availW / ratio.designWidth;
      const sH = ratio.designHeight ? availH / targetH : 1;
      const next = Math.min(1, sW, sH);
      setScale(Math.max(0.35, Number(next.toFixed(3))));
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ratio.designWidth, ratio.designHeight]);

  const scaledW = Math.round(ratio.designWidth * scale);
  const scaledH = ratio.designHeight ? Math.round(ratio.designHeight * scale) : undefined;

  return (
    <section className="studio-dot-bg relative flex h-full min-h-[480px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-200/90 p-4 lg:min-h-0">
      {/* Top Info Pill */}
      <div className="z-10 flex w-full items-center justify-between text-xs text-slate-500">
        <span className="rounded-full bg-white/85 px-2.5 py-1 font-medium text-slate-600 shadow-2xs backdrop-blur-xs">
          {ratio.platformHint[locale]}
        </span>
        <span className="rounded-full bg-white/85 px-2.5 py-1 font-mono text-[11px] font-medium text-slate-500 shadow-2xs">
          {Math.round(scale * 100)}%
        </span>
      </div>

      {/* Scaled Live Card */}
      <div
        ref={containerRef}
        className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden py-2"
      >
        <div
          style={{
            width: `${scaledW}px`,
            height: scaledH ? `${scaledH}px` : 'auto',
            position: 'relative',
          }}
        >
          <div
            style={{
              transform: `scale(${scale})`,
              transformOrigin: 'top left',
              width: `${ratio.designWidth}px`,
            }}
          >
            <CardRenderer
              slide={currentSlide}
              totalSlides={slides.length}
              template={template}
              settings={settings}
              isPro={isPro}
            />
          </div>
        </div>
      </div>

      {/* Bottom Slide Pagination Controls */}
      <div className="z-10 flex items-center gap-3 rounded-full bg-white/95 px-3 py-1.5 shadow-sm ring-1 ring-slate-200/80 backdrop-blur-xs">
        <button
          type="button"
          onClick={() => onSelectSlide(Math.max(0, activeSlideIndex - 1))}
          disabled={activeSlideIndex === 0}
          aria-label={t.previewPrev}
          className="rounded-full p-1 text-slate-600 transition hover:bg-slate-100 disabled:opacity-30"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        <div className="flex items-center gap-1.5">
          {slides.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSlide(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === activeSlideIndex ? 'w-5 bg-slate-900' : 'w-2 bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => onSelectSlide(Math.min(slides.length - 1, activeSlideIndex + 1))}
          disabled={activeSlideIndex >= slides.length - 1}
          aria-label={t.previewNext}
          className="rounded-full p-1 text-slate-600 transition hover:bg-slate-100 disabled:opacity-30"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </section>
  );
}
