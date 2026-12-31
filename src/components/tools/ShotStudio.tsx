import React, { useEffect, useRef, useState } from 'react';
import {
  ClipboardPaste,
  Download,
  Image as ImageIcon,
  Lock,
  Sparkles,
  Upload,
} from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import { exportSingleSlidePng } from '../../lib/exporter';

interface ShotStudioProps {
  isPro: boolean;
  onOpenUpgrade: () => void;
}

type FrameStyle = 'macos-dark' | 'macos-light' | 'browser' | 'clean' | 'glass' | 'phone';
type ShotRatioId = 'auto' | '16:9' | '4:3' | '1:1' | '3:4';

const FRAMES: { id: FrameStyle; tier: 'free' | 'pro'; label: { zh: string; en: string } }[] = [
  { id: 'macos-dark', tier: 'free', label: { zh: 'macOS 深色窗', en: 'macOS Dark' } },
  { id: 'macos-light', tier: 'free', label: { zh: 'macOS 浅色窗', en: 'macOS Light' } },
  { id: 'browser', tier: 'free', label: { zh: '浏览器地址栏', en: 'Browser Bar' } },
  { id: 'clean', tier: 'free', label: { zh: '极简圆角框', en: 'Clean Card' } },
  { id: 'glass', tier: 'pro', label: { zh: '毛玻璃外框', en: 'Apple Glass' } },
  { id: 'phone', tier: 'pro', label: { zh: '移动端手机壳', en: 'Mobile Shell' } },
];

const BACKDROPS: { id: string; tier: 'free' | 'pro'; bg: string }[] = [
  { id: 'sky', tier: 'free', bg: 'linear-gradient(135deg, #38bdf8 0%, #2563eb 100%)' },
  { id: 'peach', tier: 'free', bg: 'linear-gradient(135deg, #fed7aa 0%, #fb7185 100%)' },
  { id: 'mint', tier: 'free', bg: 'linear-gradient(135deg, #a7f3d0 0%, #10b981 100%)' },
  { id: 'slate', tier: 'free', bg: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)' },
  { id: 'aurora', tier: 'pro', bg: 'linear-gradient(135deg, #6366f1 0%, #a855f7 50%, #ec4899 100%)' },
  { id: 'gold', tier: 'pro', bg: 'linear-gradient(135deg, #18181b 0%, #92400e 100%)' },
  { id: 'sunset', tier: 'pro', bg: 'linear-gradient(135deg, #f97316 0%, #db2777 100%)' },
  { id: 'ocean', tier: 'pro', bg: 'linear-gradient(135deg, #06b6d4 0%, #1d4ed8 100%)' },
  { id: 'lavender', tier: 'pro', bg: 'linear-gradient(135deg, #ddd6fe 0%, #8b5cf6 100%)' },
  { id: 'forest', tier: 'pro', bg: 'linear-gradient(135deg, #064e3b 0%, #059669 100%)' },
  { id: 'cyber', tier: 'pro', bg: 'linear-gradient(135deg, #09090b 0%, #16a34a 100%)' },
  { id: 'pearl', tier: 'pro', bg: 'linear-gradient(135deg, #f8fafc 0%, #cbd5e1 100%)' },
];

const SAMPLE_DASHBOARD_SVG =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="840" height="520" viewBox="0 0 840 520">
  <rect width="840" height="520" fill="#0f172a"/>
  <rect x="28" y="28" width="180" height="464" rx="14" fill="#1e293b"/>
  <rect x="52" y="58" width="96" height="14" rx="7" fill="#38bdf8"/>
  <rect x="52" y="102" width="128" height="10" rx="5" fill="#475569"/>
  <rect x="52" y="132" width="110" height="10" rx="5" fill="#334155"/>
  <rect x="52" y="162" width="120" height="10" rx="5" fill="#334155"/>
  <rect x="232" y="28" width="580" height="140" rx="16" fill="#1e293b"/>
  <text x="264" y="82" fill="#f8fafc" font-family="sans-serif" font-size="24" font-weight="bold">Monthly Revenue · $12,480 (+38%)</text>
  <text x="264" y="118" fill="#94a3b8" font-family="sans-serif" font-size="15">Zero-cost local SaaS analytics · Real-time conversion</text>
  <rect x="232" y="192" width="280" height="300" rx="16" fill="#1e293b"/>
  <rect x="532" y="192" width="280" height="300" rx="16" fill="#1e293b"/>
  <path d="M262 430 L320 370 L375 390 L435 300 L485 260" fill="none" stroke="#38bdf8" stroke-width="5" stroke-linecap="round"/>
  <circle cx="485" cy="260" r="7" fill="#38bdf8"/>
  <rect x="564" y="390" width="38" height="62" rx="6" fill="#334155"/>
  <rect x="618" y="340" width="38" height="112" rx="6" fill="#6366f1"/>
  <rect x="672" y="295" width="38" height="157" rx="6" fill="#38bdf8"/>
  <rect x="726" y="250" width="38" height="202" rx="6" fill="#10b981"/>
</svg>`);

const RATIO_DIMS: Record<ShotRatioId, { w: number; h: number | null }> = {
  auto: { w: 800, h: null },
  '16:9': { w: 800, h: 450 },
  '4:3': { w: 720, h: 540 },
  '1:1': { w: 600, h: 600 },
  '3:4': { w: 540, h: 720 },
};

export function ShotStudio({ isPro, onOpenUpgrade }: ShotStudioProps) {
  const { locale } = useI18n();
  const [imageSrc, setImageSrc] = useState<string>(SAMPLE_DASHBOARD_SVG);
  const [frame, setFrame] = useState<FrameStyle>('macos-dark');
  const [backdropId, setBackdropId] = useState<string>('sky');
  const [ratioId, setRatioId] = useState<ShotRatioId>('16:9');
  const [padding, setPadding] = useState(48);
  const [radius, setRadius] = useState(14);
  const [shadowLevel, setShadowLevel] = useState(2);
  const [tiltDeg, setTiltDeg] = useState(0);
  const [headline, setHeadline] = useState('');
  const [exporting, setExporting] = useState(false);

  const previewContainerRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.8);

  const activeFrame = FRAMES.find((f) => f.id === frame) ?? FRAMES[0];
  const activeBackdrop = BACKDROPS.find((b) => b.id === backdropId) ?? BACKDROPS[0];
  const proLocked = (activeFrame.tier === 'pro' || activeBackdrop.tier === 'pro' || tiltDeg !== 0) && !isPro;

  const dims = RATIO_DIMS[ratioId];

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (!file) continue;
          const reader = new FileReader();
          reader.onload = () => {
            if (typeof reader.result === 'string') setImageSrc(reader.result);
          };
          reader.readAsDataURL(file);
          break;
        }
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, []);

  useEffect(() => {
    const el = previewContainerRef.current;
    if (!el) return;
    const update = () => {
      const availW = Math.max(260, el.clientWidth - 40);
      const availH = Math.max(240, el.clientHeight - 40);
      const targetH = dims.h ?? 520;
      const next = Math.min(1, availW / dims.w, availH / targetH);
      setScale(Math.max(0.35, Number(next.toFixed(3))));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [dims.w, dims.h]);

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageSrc(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleExport = async (pixelRatio: 2 | 3) => {
    if (proLocked || (pixelRatio === 3 && !isPro)) {
      onOpenUpgrade();
      return;
    }
    if (!exportRef.current) return;
    try {
      setExporting(true);
      await exportSingleSlidePng(exportRef.current, 0, pixelRatio);
    } finally {
      setExporting(false);
    }
  };

  const renderMockup = (ref?: React.Ref<HTMLDivElement>) => {
    const shadowCss =
      shadowLevel === 0
        ? 'none'
        : shadowLevel === 1
          ? '0 14px 30px -10px rgba(15,23,42,0.28)'
          : shadowLevel === 2
            ? '0 26px 55px -12px rgba(15,23,42,0.45)'
            : '0 36px 80px -10px rgba(0,0,0,0.65)';

    const isDarkChrome = frame === 'macos-dark' || frame === 'phone';

    return (
      <div
        ref={ref}
        data-testid="shot-canvas-root"
        style={{
          width: `${dims.w}px`,
          height: dims.h ? `${dims.h}px` : 'auto',
          background: activeBackdrop.bg,
          padding: `${padding}px`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          position: 'relative',
          overflow: 'hidden',
          boxSizing: 'border-box',
        }}
      >
        {headline.trim() && (
          <div className="mb-4 text-center text-lg font-bold tracking-tight text-white drop-shadow-xs">
            {headline}
          </div>
        )}

        <div
          style={{
            width: frame === 'phone' ? '62%' : '100%',
            borderRadius: `${frame === 'phone' ? 28 : radius}px`,
            overflow: 'hidden',
            boxShadow: shadowCss,
            border:
              frame === 'glass'
                ? '6px solid rgba(255,255,255,0.42)'
                : frame === 'phone'
                  ? '8px solid #09090b'
                  : '1px solid rgba(255,255,255,0.18)',
            backgroundColor: isDarkChrome ? '#0f172a' : '#ffffff',
            transform: tiltDeg !== 0 ? `perspective(1200px) rotateY(${tiltDeg}deg)` : undefined,
          }}
        >
          {(frame === 'macos-dark' || frame === 'macos-light' || frame === 'browser') && (
            <div
              className="flex items-center justify-between px-3.5 py-2.5"
              style={{
                backgroundColor: isDarkChrome ? '#1e293b' : '#f1f5f9',
                borderBottom: isDarkChrome
                  ? '1px solid rgba(255,255,255,0.08)'
                  : '1px solid rgba(15,23,42,0.08)',
              }}
            >
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
              </div>
              {frame === 'browser' && (
                <div className="mx-4 flex-1 rounded-md bg-white px-3 py-0.5 text-center text-[10px] font-medium text-slate-400">
                  mocard.app
                </div>
              )}
              <span className="w-8" />
            </div>
          )}

          <img
            src={imageSrc}
            alt="Screenshot Mockup"
            className="block max-h-[420px] w-full object-contain"
          />
        </div>

        {!isPro && (
          <div className="absolute right-3.5 bottom-2.5 rounded-full bg-black/35 px-2.5 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-xs">
            MoCard Studio
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:flex-none lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] lg:overflow-hidden lg:grid-cols-[340px_minmax(0,1fr)_320px] lg:grid-rows-[minmax(0,1fr)]">
      {/* Left Controls */}
      <section className="flex h-full min-h-0 flex-col overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
            {locale === 'zh' ? '上传或粘贴截图' : 'Upload or Paste Screenshot'}
          </h2>
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700">
            <ClipboardPaste className="h-3 w-3" />
            Ctrl+V
          </span>
        </div>

        <label
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            handleFile(e.dataTransfer.files?.[0]);
          }}
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-200 bg-slate-50/70 p-4 text-center transition hover:border-blue-400 hover:bg-blue-50/30"
        >
          <Upload className="h-5 w-5 text-slate-500" />
          <span className="text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '点击上传 / 拖拽 / Ctrl+V 粘贴' : 'Click, Drop, or Paste Image'}
          </span>
          <input
            type="file"
            accept="image/*"
            onChange={(e) => handleFile(e.target.files?.[0])}
            className="hidden"
          />
        </label>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '顶部宣传标题（可选）' : 'Top Headline (Optional)'}
          </label>
          <input
            type="text"
            data-testid="shot-title-input"
            value={headline}
            onChange={(e) => setHeadline(e.target.value)}
            placeholder={locale === 'zh' ? '例如：一键生成高颜值产品宣传图' : 'e.g. Ship cleaner product screenshots'}
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '设备外框风格' : 'Device Frame'}
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {FRAMES.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => setFrame(f.id)}
                className={`flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-medium transition ${
                  frame === f.id
                    ? 'border-blue-600 bg-blue-50 text-blue-700'
                    : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="truncate">{f.label[locale]}</span>
                {f.tier === 'pro' && !isPro && <Lock className="h-3 w-3 shrink-0 text-amber-500" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '输出画幅比例' : 'Aspect Ratio'}
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(['16:9', '4:3', '1:1', '3:4', 'auto'] as ShotRatioId[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRatioId(r)}
                className={`rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  ratioId === r ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {r.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Center Preview */}
      <section className="studio-dot-bg relative flex h-full min-h-[420px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-200/90 p-4 lg:min-h-0">
        <div className="flex w-full items-center justify-between text-xs text-slate-500">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-2.5 py-1 font-medium text-slate-600 shadow-2xs">
            <ImageIcon className="h-3.5 w-3.5" />
            {ratioId.toUpperCase()}
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium">
            {Math.round(scale * 100)}%
          </span>
        </div>

        <div ref={previewContainerRef} className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          <div
            style={{
              width: `${Math.round(dims.w * scale)}px`,
              height: dims.h ? `${Math.round(dims.h * scale)}px` : 'auto',
            }}
          >
            <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: `${dims.w}px` }}>
              {renderMockup()}
            </div>
          </div>
        </div>
      </section>

      {/* Right Backdrops & Export */}
      <aside className="flex h-full min-h-0 flex-col justify-between overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-bold tracking-wide text-slate-800 uppercase">
              {locale === 'zh' ? '渐变背景 (4 免费 + 8 Pro)' : 'Gradient Backdrops'}
            </label>
            <div className="grid grid-cols-4 gap-2">
              {BACKDROPS.map((b) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBackdropId(b.id)}
                  className={`relative h-10 rounded-xl border-2 transition ${
                    backdropId === b.id ? 'border-slate-900 scale-105' : 'border-white shadow-xs'
                  }`}
                  style={{ background: b.bg }}
                >
                  {b.tier === 'pro' && !isPro && (
                    <span className="absolute top-1 right-1 rounded bg-black/70 px-1 text-[8px] font-bold text-amber-300">
                      PRO
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
              <span>{locale === 'zh' ? '外边距' : 'Padding'}</span>
              <span className="font-mono text-slate-500">{padding}px</span>
            </div>
            <input
              type="range"
              min={20}
              max={92}
              step={4}
              value={padding}
              onChange={(e) => setPadding(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
              <span>{locale === 'zh' ? '圆角半径' : 'Corner Radius'}</span>
              <span className="font-mono text-slate-500">{radius}px</span>
            </div>
            <input
              type="range"
              min={0}
              max={28}
              step={2}
              value={radius}
              onChange={(e) => setRadius(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
              <span>{locale === 'zh' ? '阴影深度' : 'Shadow Depth'}</span>
              <span className="font-mono text-slate-500">{shadowLevel}</span>
            </div>
            <input
              type="range"
              min={0}
              max={3}
              step={1}
              value={shadowLevel}
              onChange={(e) => setShadowLevel(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
          </div>

          <div>
            <div className="mb-1 flex justify-between text-xs font-semibold text-slate-700">
              <span>{locale === 'zh' ? '3D 透视旋转 (Pro)' : '3D Perspective (Pro)'}</span>
              <span className="font-mono text-slate-500">{tiltDeg}°</span>
            </div>
            <input
              type="range"
              min={-12}
              max={12}
              step={2}
              value={tiltDeg}
              onChange={(e) => setTiltDeg(Number(e.target.value))}
              className="w-full accent-slate-900"
            />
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
                {locale === 'zh' ? '当前使用了 Pro 样式，解锁后即可导出' : 'Pro style selected — unlock to export'}
              </span>
            </button>
          )}

          <button
            type="button"
            data-testid="shot-export-2x"
            disabled={exporting}
            onClick={() => handleExport(2)}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            <span>{locale === 'zh' ? '导出 2x 高清 PNG' : 'Export 2x HD PNG'}</span>
          </button>

          <button
            type="button"
            data-testid="shot-export-3x"
            disabled={exporting}
            onClick={() => handleExport(3)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            {!isPro && <Lock className="h-3.5 w-3.5 text-amber-500" />}
            <span>{locale === 'zh' ? '导出 3x 超清无水印 PNG' : 'Export 3x Ultra-HD PNG'}</span>
          </button>
        </div>
      </aside>

      {/* Offscreen 1:1 Export Container */}
      <div aria-hidden="true" style={{ position: 'fixed', left: '-99999px', top: 0, pointerEvents: 'none' }}>
        {renderMockup(exportRef)}
      </div>
    </div>
  );
}
