import React, { useEffect, useRef, useState } from 'react';
import { FileText, Lock, Plus, Sparkles, Trash2 } from 'lucide-react';
import { useI18n } from '../../i18n/useI18n';
import {
  DEFAULT_RESUME_EN,
  DEFAULT_RESUME_ZH,
  RESUME_TEMPLATES,
  ResumeData,
  ResumeTemplateId,
} from '../../lib/resume';
import { exportA4ElementToPdf } from '../../lib/exporter';

interface ResumeStudioProps {
  isPro: boolean;
  onOpenUpgrade: () => void;
}

const ACCENT_COLORS = ['#0f172a', '#2563eb', '#059669', '#991b1b', '#b45309'];

export function ResumeStudio({ isPro, onOpenUpgrade }: ResumeStudioProps) {
  const { locale } = useI18n();
  const [data, setData] = useState<ResumeData>(() =>
    locale === 'zh' ? DEFAULT_RESUME_ZH : DEFAULT_RESUME_EN
  );
  const [templateId, setTemplateId] = useState<ResumeTemplateId>('classic');
  const [accent, setAccent] = useState<string>('#0f172a');
  const [exporting, setExporting] = useState(false);

  const previewWrapRef = useRef<HTMLDivElement>(null);
  const exportRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.62);

  const activeTemplate = RESUME_TEMPLATES.find((t) => t.id === templateId) ?? RESUME_TEMPLATES[0];
  const proLocked = activeTemplate.tier === 'pro' && !isPro;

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

  const updateField = <K extends keyof ResumeData>(key: K, val: ResumeData[K]) => {
    setData((prev) => ({ ...prev, [key]: val }));
  };

  const handleExportPdf = async () => {
    if (proLocked) {
      onOpenUpgrade();
      return;
    }
    if (!exportRef.current) return;
    try {
      setExporting(true);
      const safeName = (data.name || 'resume').replace(/[^\w\u4e00-\u9fff-]+/g, '-');
      await exportA4ElementToPdf(exportRef.current, `${safeName}-resume.pdf`, 2);
    } finally {
      setExporting(false);
    }
  };

  const renderA4Sheet = (ref?: React.Ref<HTMLDivElement>) => {
    const isSerif = templateId === 'executive';
    const isSplit = templateId === 'tech-split';
    const skillList = data.skills
      .split(/[,，\n]/)
      .map((s) => s.trim())
      .filter(Boolean);

    return (
      <div
        ref={ref}
        data-testid="resume-a4-root"
        style={{
          width: '794px',
          minHeight: '1123px',
          backgroundColor: '#ffffff',
          color: '#0f172a',
          padding: isSplit ? '0' : '48px 52px',
          fontFamily: isSerif
            ? '"Playfair Display", "Songti SC", "STSong", Georgia, serif'
            : '"Inter", "PingFang SC", "Microsoft YaHei", sans-serif',
          boxSizing: 'border-box',
          display: 'flex',
          flexDirection: isSplit ? 'row' : 'column',
          position: 'relative',
          boxShadow: '0 20px 50px -12px rgba(15, 23, 42, 0.16)',
        }}
      >
        {isSplit ? (
          <>
            <aside
              style={{
                width: '250px',
                backgroundColor: accent,
                color: '#f8fafc',
                padding: '44px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: '22px',
              }}
            >
              <div>
                <h1 className="text-2xl font-bold tracking-tight">{data.name}</h1>
                <p className="mt-1 text-xs font-medium text-white/80">{data.title}</p>
              </div>
              <div className="space-y-1.5 text-[11px] text-white/85">
                {data.email && <div>{data.email}</div>}
                {data.phone && <div>{data.phone}</div>}
                {data.location && <div>{data.location}</div>}
                {data.website && <div>{data.website}</div>}
              </div>
              <div>
                <h3 className="mb-2 border-b border-white/25 pb-1 text-xs font-bold tracking-wider uppercase">
                  {locale === 'zh' ? '核心技能' : 'Skills'}
                </h3>
                <div className="flex flex-wrap gap-1.5">
                  {skillList.map((sk, i) => (
                    <span key={i} className="rounded bg-white/15 px-2 py-0.5 text-[11px]">
                      {sk}
                    </span>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="mb-2 border-b border-white/25 pb-1 text-xs font-bold tracking-wider uppercase">
                  {locale === 'zh' ? '教育背景' : 'Education'}
                </h3>
                {data.education.map((edu) => (
                  <div key={edu.id} className="mb-2 text-[11px]">
                    <div className="font-bold">{edu.school}</div>
                    <div className="text-white/80">{edu.degree}</div>
                    <div className="text-white/60">{edu.period}</div>
                  </div>
                ))}
              </div>
            </aside>
            <div className="flex-1 p-11 space-y-6">
              {data.summary && (
                <div>
                  <h2
                    className="mb-2 border-b pb-1 text-xs font-bold tracking-wider uppercase"
                    style={{ color: accent, borderColor: '#e2e8f0' }}
                  >
                    {locale === 'zh' ? '个人简介' : 'Summary'}
                  </h2>
                  <p className="text-[12.5px] leading-relaxed text-slate-700">{data.summary}</p>
                </div>
              )}
              <div>
                <h2
                  className="mb-3 border-b pb-1 text-xs font-bold tracking-wider uppercase"
                  style={{ color: accent, borderColor: '#e2e8f0' }}
                >
                  {locale === 'zh' ? '工作经历' : 'Experience'}
                </h2>
                <div className="space-y-4">
                  {data.experiences.map((exp) => (
                    <div key={exp.id}>
                      <div className="flex items-baseline justify-between">
                        <span className="text-sm font-bold text-slate-900">{exp.role}</span>
                        <span className="text-[11px] font-medium text-slate-500">{exp.period}</span>
                      </div>
                      <div className="mb-1.5 text-xs font-semibold" style={{ color: accent }}>
                        {exp.company}
                      </div>
                      <ul className="list-disc space-y-1 pl-4 text-[12px] leading-relaxed text-slate-700">
                        {exp.bullets
                          .split('\n')
                          .map((b) => b.trim())
                          .filter(Boolean)
                          .map((b, i) => (
                            <li key={i}>{b}</li>
                          ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Top Header */}
            <header
              className="mb-5 pb-4"
              style={{
                borderBottom: `2px solid ${templateId === 'modern' ? accent : '#0f172a'}`,
              }}
            >
              <h1 className="text-[28px] font-bold tracking-tight text-slate-900">{data.name}</h1>
              <div className="mt-1 text-sm font-semibold" style={{ color: accent }}>
                {data.title}
              </div>
              <div className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-slate-600">
                {data.email && <span>{data.email}</span>}
                {data.phone && <span>· {data.phone}</span>}
                {data.location && <span>· {data.location}</span>}
                {data.website && <span>· {data.website}</span>}
              </div>
            </header>

            {data.summary && (
              <section className="mb-5">
                <h2
                  className="mb-1.5 text-xs font-bold tracking-widest uppercase"
                  style={{ color: accent }}
                >
                  {locale === 'zh' ? '个人简介' : 'Professional Summary'}
                </h2>
                <p className="text-[12.5px] leading-relaxed text-slate-700">{data.summary}</p>
              </section>
            )}

            <section className="mb-5">
              <h2
                className="mb-2.5 border-b border-slate-200 pb-1 text-xs font-bold tracking-widest uppercase"
                style={{ color: accent }}
              >
                {locale === 'zh' ? '工作经历' : 'Experience'}
              </h2>
              <div className="space-y-4">
                {data.experiences.map((exp) => (
                  <div key={exp.id}>
                    <div className="flex items-baseline justify-between">
                      <div className="text-[14px] font-bold text-slate-900">
                        {exp.role}{' '}
                        <span className="font-semibold text-slate-600">· {exp.company}</span>
                      </div>
                      <span className="text-[11.5px] font-medium text-slate-500">{exp.period}</span>
                    </div>
                    <ul className="mt-1.5 list-disc space-y-1 pl-4 text-[12.2px] leading-relaxed text-slate-700">
                      {exp.bullets
                        .split('\n')
                        .map((b) => b.trim())
                        .filter(Boolean)
                        .map((b, i) => (
                          <li key={i}>{b}</li>
                        ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            <section className="mb-5">
              <h2
                className="mb-2 border-b border-slate-200 pb-1 text-xs font-bold tracking-widest uppercase"
                style={{ color: accent }}
              >
                {locale === 'zh' ? '教育背景' : 'Education'}
              </h2>
              {data.education.map((edu) => (
                <div key={edu.id} className="flex items-baseline justify-between text-[12.5px]">
                  <div>
                    <span className="font-bold text-slate-900">{edu.school}</span>
                    <span className="text-slate-600"> · {edu.degree}</span>
                  </div>
                  <span className="text-[11.5px] text-slate-500">{edu.period}</span>
                </div>
              ))}
            </section>

            <section>
              <h2
                className="mb-2 border-b border-slate-200 pb-1 text-xs font-bold tracking-widest uppercase"
                style={{ color: accent }}
              >
                {locale === 'zh' ? '专业技能' : 'Skills'}
              </h2>
              <div className="flex flex-wrap gap-1.5">
                {skillList.map((sk, i) => (
                  <span
                    key={i}
                    className="rounded-md bg-slate-100 px-2.5 py-0.5 text-[11.5px] font-medium text-slate-800"
                  >
                    {sk}
                  </span>
                ))}
              </div>
            </section>
          </>
        )}

        {!isPro && (
          <div className="absolute right-8 bottom-5 text-[10px] text-slate-400">
            Created with MoCard Studio
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="mx-auto grid w-full max-w-[1600px] flex-1 grid-cols-1 gap-4 p-4 sm:p-6 lg:flex-none lg:h-[calc(100vh-64px)] lg:max-h-[calc(100vh-64px)] lg:overflow-hidden lg:grid-cols-[410px_minmax(0,1fr)_290px] lg:grid-rows-[minmax(0,1fr)]">
      {/* Left Form */}
      <section className="flex h-full min-h-0 flex-col overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
            {locale === 'zh' ? 'ATS 简历内容' : 'Resume Details'}
          </h2>
          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={() => setData(DEFAULT_RESUME_ZH)}
              className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
            >
              中文示例
            </button>
            <button
              type="button"
              onClick={() => setData(DEFAULT_RESUME_EN)}
              className="rounded-md bg-slate-100 px-2 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-200"
            >
              EN Sample
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={data.name}
            onChange={(e) => updateField('name', e.target.value)}
            placeholder={locale === 'zh' ? '姓名' : 'Full Name'}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={data.title}
            onChange={(e) => updateField('title', e.target.value)}
            placeholder={locale === 'zh' ? '求职意向 / 头衔' : 'Role / Title'}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={data.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="Email"
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={data.phone}
            onChange={(e) => updateField('phone', e.target.value)}
            placeholder={locale === 'zh' ? '电话' : 'Phone'}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={data.location}
            onChange={(e) => updateField('location', e.target.value)}
            placeholder={locale === 'zh' ? '城市' : 'Location'}
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
          <input
            type="text"
            value={data.website}
            onChange={(e) => updateField('website', e.target.value)}
            placeholder="GitHub / Portfolio"
            className="rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '个人优势总结' : 'Summary'}
          </label>
          <textarea
            rows={3}
            value={data.summary}
            onChange={(e) => updateField('summary', e.target.value)}
            className="w-full rounded-lg border border-slate-200 p-2 text-xs leading-relaxed"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-xs font-semibold text-slate-700">
              {locale === 'zh' ? '工作经历' : 'Experience'}
            </label>
            <button
              type="button"
              onClick={() =>
                updateField('experiences', [
                  ...data.experiences,
                  {
                    id: String(Date.now()),
                    role: locale === 'zh' ? '职位名称' : 'Role Title',
                    company: locale === 'zh' ? '公司名称' : 'Company',
                    period: '2024 — 2026',
                    bullets: locale === 'zh' ? '核心成果描述' : 'Key achievement',
                  },
                ])
              }
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-600 hover:underline"
            >
              <Plus className="h-3 w-3" />
              {locale === 'zh' ? '添加经历' : 'Add'}
            </button>
          </div>

          {data.experiences.map((exp, idx) => (
            <div key={exp.id} className="space-y-1.5 rounded-xl border border-slate-200 bg-slate-50/70 p-2.5">
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={exp.role}
                  onChange={(e) => {
                    const next = [...data.experiences];
                    next[idx] = { ...exp, role: e.target.value };
                    updateField('experiences', next);
                  }}
                  className="flex-1 rounded border border-slate-200 bg-white px-2 py-1 text-xs font-semibold"
                />
                <button
                  type="button"
                  onClick={() =>
                    updateField(
                      'experiences',
                      data.experiences.filter((x) => x.id !== exp.id)
                    )
                  }
                  className="text-slate-400 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                <input
                  type="text"
                  value={exp.company}
                  onChange={(e) => {
                    const next = [...data.experiences];
                    next[idx] = { ...exp, company: e.target.value };
                    updateField('experiences', next);
                  }}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                />
                <input
                  type="text"
                  value={exp.period}
                  onChange={(e) => {
                    const next = [...data.experiences];
                    next[idx] = { ...exp, period: e.target.value };
                    updateField('experiences', next);
                  }}
                  className="rounded border border-slate-200 bg-white px-2 py-1 text-xs"
                />
              </div>
              <textarea
                rows={3}
                value={exp.bullets}
                onChange={(e) => {
                  const next = [...data.experiences];
                  next[idx] = { ...exp, bullets: e.target.value };
                  updateField('experiences', next);
                }}
                className="w-full rounded border border-slate-200 bg-white p-2 text-xs leading-relaxed"
              />
            </div>
          ))}
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            {locale === 'zh' ? '专业技能（逗号分隔）' : 'Skills (comma-separated)'}
          </label>
          <input
            type="text"
            value={data.skills}
            onChange={(e) => updateField('skills', e.target.value)}
            className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs"
          />
        </div>
      </section>

      {/* Center A4 Live Preview */}
      <section className="studio-dot-bg relative flex h-full min-h-[480px] flex-col items-center justify-between overflow-hidden rounded-2xl border border-slate-200/90 p-4 lg:min-h-0">
        <div className="flex w-full items-center justify-between text-xs text-slate-500">
          <span className="rounded-full bg-white/90 px-2.5 py-1 font-medium text-slate-600 shadow-2xs">
            A4 · 210 × 297 mm
          </span>
          <span className="rounded-full bg-white/90 px-2.5 py-1 font-mono text-[11px] font-medium">
            {Math.round(scale * 100)}%
          </span>
        </div>

        <div ref={previewWrapRef} className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden">
          <div style={{ width: `${Math.round(794 * scale)}px`, height: `${Math.round(1123 * scale)}px` }}>
            <div style={{ transform: `scale(${scale})`, transformOrigin: 'top left', width: '794px' }}>
              {renderA4Sheet()}
            </div>
          </div>
        </div>
      </section>

      {/* Right Templates & Export */}
      <aside className="flex h-full min-h-0 flex-col justify-between overflow-y-auto rounded-2xl border border-slate-200/90 bg-white p-4 shadow-xs">
        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-xs font-bold tracking-wide text-slate-800 uppercase">
              {locale === 'zh' ? 'ATS 简历模板' : 'Resume Templates'}
            </label>
            <div className="space-y-2">
              {RESUME_TEMPLATES.map((tpl) => (
                <button
                  key={tpl.id}
                  type="button"
                  onClick={() => setTemplateId(tpl.id)}
                  className={`flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    templateId === tpl.id
                      ? 'border-blue-600 bg-blue-50 text-blue-700'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{tpl.name[locale]}</span>
                  {tpl.tier === 'pro' && !isPro && <Lock className="h-3.5 w-3.5 text-amber-500" />}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-slate-700">
              {locale === 'zh' ? '主题强调色' : 'Accent Color'}
            </label>
            <div className="flex items-center gap-2">
              {ACCENT_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setAccent(c)}
                  className={`h-7 w-7 rounded-full border-2 transition ${
                    accent === c ? 'border-slate-900 scale-110' : 'border-white shadow-xs'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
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
                {locale === 'zh' ? '此模板属 Pro 买断版，升级后导出 PDF' : 'Pro template — unlock to export PDF'}
              </span>
            </button>
          )}
          <button
            type="button"
            data-testid="resume-export-pdf"
            disabled={exporting}
            onClick={handleExportPdf}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
          >
            <FileText className="h-4 w-4" />
            <span>{locale === 'zh' ? '导出高清 A4 PDF 简历' : 'Export A4 PDF Resume'}</span>
          </button>
        </div>
      </aside>

      {/* Offscreen 1:1 Export Container */}
      <div aria-hidden="true" style={{ position: 'fixed', left: '-99999px', top: 0, pointerEvents: 'none' }}>
        {renderA4Sheet(exportRef)}
      </div>
    </div>
  );
}
