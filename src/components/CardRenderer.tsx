import React from 'react';
import { CardBlock, InlineSpan, ParsedSlide } from '../lib/markdown';
import { CardTemplate, FONT_STACKS } from '../config/templates';
import { getRatioSpec } from '../config/ratios';
import { CardSettings } from '../types/studio';
import { useI18n } from '../i18n/useI18n';

interface CardRendererProps {
  slide: ParsedSlide;
  totalSlides: number;
  template: CardTemplate;
  settings: CardSettings;
  isPro: boolean;
  /** When true, applies Pro watermark removal/custom branding if configured; free export always shows watermark */
  forExport?: boolean;
}

function renderInlineSpans(spans: InlineSpan[], template: CardTemplate) {
  return spans.map((span, idx) => {
    switch (span.type) {
      case 'bold':
        return (
          <strong key={idx} className="font-bold" style={{ color: template.textPrimary }}>
            {span.text}
          </strong>
        );
      case 'italic':
        return (
          <em key={idx} className="italic opacity-90">
            {span.text}
          </em>
        );
      case 'code':
        return (
          <code
            key={idx}
            className="mx-0.5 rounded px-1.5 py-0.5 text-[0.86em] font-medium"
            style={{
              backgroundColor: template.accentSoft,
              color: template.accent,
              fontFamily: FONT_STACKS.mono.css,
            }}
          >
            {span.text}
          </code>
        );
      case 'highlight':
        return (
          <mark
            key={idx}
            className="mx-0.5 rounded-sm px-1.5 py-0.5 font-semibold"
            style={{
              backgroundColor: template.highlightBg,
              color: template.highlightText,
            }}
          >
            {span.text}
          </mark>
        );
      default:
        return <React.Fragment key={idx}>{span.text}</React.Fragment>;
    }
  });
}

function renderBlock(
  block: CardBlock,
  idx: number,
  template: CardTemplate,
  isCover: boolean,
  scale: number
) {
  switch (block.type) {
    case 'h1':
      return (
        <h1
          key={idx}
          className="font-bold tracking-tight"
          style={{
            color: template.textPrimary,
            fontSize: `${(isCover ? 34 : 28) * scale}px`,
            lineHeight: 1.2,
            marginBottom: `${14 * scale}px`,
          }}
        >
          {renderInlineSpans(block.spans, template)}
        </h1>
      );
    case 'h2':
      return (
        <h2
          key={idx}
          className="font-bold tracking-tight"
          style={{
            color: template.textPrimary,
            fontSize: `${22 * scale}px`,
            lineHeight: 1.3,
            marginBottom: `${10 * scale}px`,
          }}
        >
          {renderInlineSpans(block.spans, template)}
        </h2>
      );
    case 'h3':
      return (
        <h3
          key={idx}
          className="font-semibold"
          style={{
            color: template.accent,
            fontSize: `${16 * scale}px`,
            lineHeight: 1.4,
            marginBottom: `${8 * scale}px`,
          }}
        >
          {renderInlineSpans(block.spans, template)}
        </h3>
      );
    case 'paragraph':
      return (
        <p
          key={idx}
          className="whitespace-pre-line"
          style={{
            color: template.textSecondary,
            fontSize: `${(isCover ? 16.5 : 15) * scale}px`,
            lineHeight: 1.65,
            marginBottom: `${12 * scale}px`,
          }}
        >
          {renderInlineSpans(block.spans, template)}
        </p>
      );
    case 'quote':
      return (
        <blockquote
          key={idx}
          className="rounded-r-lg"
          style={{
            backgroundColor: template.quoteBg,
            borderLeft: `3.5px solid ${template.quoteBorder}`,
            padding: `${11 * scale}px ${14 * scale}px`,
            color: template.textPrimary,
            fontSize: `${14.5 * scale}px`,
            lineHeight: 1.6,
            marginBottom: `${12 * scale}px`,
          }}
        >
          {renderInlineSpans(block.spans, template)}
        </blockquote>
      );
    case 'bulletList':
      return (
        <ul
          key={idx}
          className="space-y-1.5"
          style={{
            marginBottom: `${12 * scale}px`,
            fontSize: `${14.5 * scale}px`,
            lineHeight: 1.55,
            color: template.textSecondary,
          }}
        >
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="mt-[0.48em] h-1.5 w-1.5 shrink-0 rounded-full"
                style={{ backgroundColor: template.accent }}
              />
              <span>{renderInlineSpans(item, template)}</span>
            </li>
          ))}
        </ul>
      );
    case 'orderedList':
      return (
        <ol
          key={idx}
          className="space-y-2"
          style={{
            marginBottom: `${12 * scale}px`,
            fontSize: `${14.5 * scale}px`,
            lineHeight: 1.55,
            color: template.textSecondary,
          }}
        >
          {block.items.map((item, i) => (
            <li key={i} className="flex items-start gap-2.5">
              <span
                className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-bold"
                style={{
                  backgroundColor: template.accentSoft,
                  color: template.accent,
                }}
              >
                {i + 1}
              </span>
              <span>{renderInlineSpans(item, template)}</span>
            </li>
          ))}
        </ol>
      );
    case 'checklist':
      return (
        <div
          key={idx}
          className="space-y-2"
          style={{
            marginBottom: `${12 * scale}px`,
            fontSize: `${14.5 * scale}px`,
            lineHeight: 1.55,
          }}
        >
          {block.items.map((item, i) => (
            <div key={i} className="flex items-start gap-2.5">
              <span
                className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded border text-[11px] font-bold"
                style={{
                  borderColor: item.checked ? template.accent : template.textSecondary,
                  backgroundColor: item.checked ? template.accent : 'transparent',
                  color: item.checked ? '#ffffff' : 'transparent',
                }}
              >
                ✓
              </span>
              <span
                style={{
                  color: item.checked ? template.textPrimary : template.textSecondary,
                  textDecoration: item.checked ? 'none' : 'none',
                }}
              >
                {renderInlineSpans(item.spans, template)}
              </span>
            </div>
          ))}
        </div>
      );
    case 'code':
      return (
        <div
          key={idx}
          className="overflow-hidden rounded-xl"
          style={{
            backgroundColor: template.codeBg,
            color: template.codeText,
            marginBottom: `${12 * scale}px`,
            border: '1px solid rgba(255,255,255,0.1)',
          }}
        >
          <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-rose-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-amber-400/90" />
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/90" />
            </div>
            {block.language && (
              <span className="text-[10px] uppercase tracking-wider opacity-60">
                {block.language}
              </span>
            )}
          </div>
          <pre
            className="overflow-x-auto p-3 whitespace-pre-wrap break-words"
            style={{
              fontFamily: FONT_STACKS.mono.css,
              fontSize: `${12 * scale}px`,
              lineHeight: 1.55,
            }}
          >
            <code>{block.code}</code>
          </pre>
        </div>
      );
    case 'tags':
      return (
        <div key={idx} className="flex flex-wrap gap-1.5" style={{ marginBottom: `${10 * scale}px` }}>
          {block.tags.map((tag, i) => (
            <span
              key={i}
              className="rounded-full px-2.5 py-0.5 font-medium"
              style={{
                backgroundColor: template.tagBg,
                color: template.tagText,
                fontSize: `${12 * scale}px`,
              }}
            >
              {tag}
            </span>
          ))}
        </div>
      );
    case 'divider':
      return (
        <hr
          key={idx}
          className="my-3 border-0"
          style={{
            height: '1px',
            backgroundColor: template.isDark ? 'rgba(255,255,255,0.14)' : 'rgba(15,23,42,0.1)',
          }}
        />
      );
  }
}

export const CardRenderer = React.forwardRef<HTMLDivElement, CardRendererProps>(
  ({ slide, totalSlides, template, settings, isPro }, ref) => {
    const { t } = useI18n();
    const ratio = getRatioSpec(settings.ratioId);
    const outerPad = Math.round(28 * settings.paddingScale);
    const innerPad = Math.round(28 * settings.paddingScale);
    const outerBg = settings.customOuterBg && isPro ? settings.customOuterBg : template.outerBg;
    const fontCss = FONT_STACKS[settings.fontPreset]?.css ?? FONT_STACKS[template.defaultFont].css;

    const pageStr = `${String(slide.index + 1).padStart(2, '0')} / ${String(totalSlides).padStart(2, '0')}`;
    const showCustomCreator = isPro && !settings.hideWatermark && (settings.creatorName.trim() || settings.creatorHandle.trim());
    const showFreeWatermark = !isPro || (!settings.hideWatermark && !showCustomCreator);

    return (
      <div
        ref={ref}
        data-testid="card-canvas-root"
        style={{
          width: `${ratio.designWidth}px`,
          height: ratio.designHeight ? `${ratio.designHeight}px` : 'auto',
          minHeight: ratio.designHeight ? `${ratio.designHeight}px` : '480px',
          background: outerBg,
          padding: `${outerPad}px`,
          fontFamily: fontCss,
          position: 'relative',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {/* Optional decorative outer pattern */}
        {template.decorStyle === 'grid' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              backgroundImage: template.isDark
                ? 'linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)'
                : 'linear-gradient(rgba(0,0,0,0.05) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.05) 1px, transparent 1px)',
              backgroundSize: '24px 24px',
            }}
          />
        )}
        {template.decorStyle === 'dots' && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              pointerEvents: 'none',
              backgroundImage: template.isDark
                ? 'radial-gradient(rgba(255,255,255,0.12) 1px, transparent 1px)'
                : 'radial-gradient(rgba(0,0,0,0.08) 1px, transparent 1px)',
              backgroundSize: '16px 16px',
            }}
          />
        )}
        {template.decorStyle === 'cornerGlow' && (
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              right: '-60px',
              width: '220px',
              height: '220px',
              borderRadius: '9999px',
              background: template.accentSoft,
              filter: 'blur(36px)',
              pointerEvents: 'none',
            }}
          />
        )}

        {/* Inner Card Surface */}
        <div
          style={{
            position: 'relative',
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            background: template.cardBg,
            border: template.cardBorder,
            boxShadow: template.cardShadow,
            borderRadius: template.decorStyle === 'grid' || template.id === 'bauhaus-bold' ? '8px' : '20px',
            padding: `${innerPad}px`,
            overflow: 'hidden',
            boxSizing: 'border-box',
          }}
        >
          {/* Top Accent Bar for topBar / terminal themes */}
          {template.decorStyle === 'topBar' && (
            <div
              style={{
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                height: '5px',
                background: template.accent,
              }}
            />
          )}
          {template.decorStyle === 'terminal' && (
            <div
              className="mb-4 flex items-center justify-between border-b pb-2.5"
              style={{
                borderColor: template.isDark ? 'rgba(255,255,255,0.12)' : 'rgba(0,0,0,0.12)',
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              <span
                className="text-[11px] font-medium tracking-wider opacity-65"
                style={{ color: template.textSecondary, fontFamily: FONT_STACKS.mono.css }}
              >
                mocard.md
              </span>
            </div>
          )}

          {/* Subtle Grain Overlay (Pro toggle) */}
          {settings.grainOverlay && isPro && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                opacity: 0.04,
                pointerEvents: 'none',
                backgroundImage:
                  'radial-gradient(#000 0.7px, transparent 0.7px), radial-gradient(#000 0.7px, transparent 0.7px)',
                backgroundSize: '8px 8px',
                backgroundPosition: '0 0, 4px 4px',
              }}
            />
          )}

          {/* Header Metadata Row */}
          {(settings.showHeaderBadge || settings.showPageNumbers) && (
            <div className="mb-4 flex items-center justify-between gap-3">
              {settings.showHeaderBadge ? (
                <span
                  className="inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wider uppercase"
                  style={{
                    backgroundColor: template.accentSoft,
                    color: template.accent,
                  }}
                >
                  {settings.headerBadgeText.trim() || t.defaultCreatorBadge}
                </span>
              ) : (
                <span />
              )}
              {settings.showPageNumbers && (
                <span
                  className="text-[11px] font-semibold tabular-nums tracking-wider"
                  style={{
                    color: template.textSecondary,
                    fontFamily: FONT_STACKS.mono.css,
                  }}
                >
                  {pageStr}
                </span>
              )}
            </div>
          )}

          {/* Main Content Area */}
          <div
            className={`flex flex-1 flex-col ${slide.isCover ? 'justify-center' : 'justify-start'}`}
          >
            {slide.blocks.map((b, idx) =>
              renderBlock(b, idx, template, slide.isCover, settings.fontScale)
            )}
          </div>

          {/* Footer Watermark / Custom Creator Brand */}
          {(showCustomCreator || showFreeWatermark) && (
            <div
              className="mt-4 flex items-center justify-between border-t pt-3"
              style={{
                borderColor: template.isDark
                  ? 'rgba(255,255,255,0.1)'
                  : 'rgba(15,23,42,0.08)',
              }}
            >
              {showCustomCreator ? (
                <div className="flex items-center gap-2.5">
                  {settings.creatorAvatar ? (
                    <img
                      src={settings.creatorAvatar}
                      alt={settings.creatorName}
                      className="h-7 w-7 rounded-full object-cover"
                    />
                  ) : (
                    <div
                      className="flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold text-white"
                      style={{ backgroundColor: template.accent }}
                    >
                      {(settings.creatorName || 'M').slice(0, 1).toUpperCase()}
                    </div>
                  )}
                  <div className="leading-tight">
                    {settings.creatorName && (
                      <div
                        className="text-xs font-semibold"
                        style={{ color: template.textPrimary }}
                      >
                        {settings.creatorName}
                      </div>
                    )}
                    {settings.creatorHandle && (
                      <div
                        className="text-[11px]"
                        style={{ color: template.textSecondary }}
                      >
                        {settings.creatorHandle}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: template.accent }}
                  />
                  <span
                    className="text-[11px] font-medium tracking-wide opacity-75"
                    style={{ color: template.textSecondary }}
                  >
                    {t.madeWithWatermark}
                  </span>
                </div>
              )}

              <span
                className="text-[10px] font-medium tracking-widest uppercase opacity-45"
                style={{ color: template.textSecondary }}
              >
                {ratio.id === 'auto' ? 'LONG' : ratio.id}
              </span>
            </div>
          )}
        </div>
      </div>
    );
  }
);

CardRenderer.displayName = 'CardRenderer';
