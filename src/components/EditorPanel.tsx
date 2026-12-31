import { useRef, useState } from 'react';
import { Bold, Code, Highlighter, Quote, Scissors, SplitSquareHorizontal } from 'lucide-react';
import { smartAutoPaginate } from '../lib/markdown';
import { useI18n } from '../i18n/useI18n';

interface EditorPanelProps {
  markdown: string;
  onChangeMarkdown: (next: string) => void;
  slideCount: number;
  activeSlideIndex: number;
  onSelectSlide: (idx: number) => void;
}

export function EditorPanel({
  markdown,
  onChangeMarkdown,
  slideCount,
  activeSlideIndex,
  onSelectSlide,
}: EditorPanelProps) {
  const { t } = useI18n();
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [splitFeedback, setSplitFeedback] = useState(false);

  const insertSnippet = (before: string, after = '', placeholder = '') => {
    const el = textareaRef.current;
    if (!el) return;
    const start = el.selectionStart;
    const end = el.selectionEnd;
    const selected = markdown.slice(start, end) || placeholder;
    const next = markdown.slice(0, start) + before + selected + after + markdown.slice(end);
    onChangeMarkdown(next);
    requestAnimationFrame(() => {
      el.focus();
      const cursorPos = start + before.length + selected.length;
      el.setSelectionRange(cursorPos, cursorPos);
    });
  };

  const handleSmartSplit = () => {
    const next = smartAutoPaginate(markdown);
    if (next) {
      onChangeMarkdown(next);
      onSelectSlide(0);
      setSplitFeedback(true);
      setTimeout(() => setSplitFeedback(false), 1800);
    }
  };

  return (
    <section className="flex h-full min-h-0 flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs">
      {/* Editor Header */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2">
          <h2 className="text-xs font-bold tracking-wide text-slate-800 uppercase">
            {t.editorTitle}
          </h2>
          <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
            {t.slidesCount} {slideCount} {t.slideUnit}
          </span>
        </div>

        <button
          type="button"
          data-testid="smart-split-btn"
          onClick={handleSmartSplit}
          className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1 text-xs font-semibold text-blue-700 transition hover:bg-blue-100"
        >
          <Scissors className="h-3.5 w-3.5" />
          <span>{splitFeedback ? t.smartSplitDone : t.smartSplit}</span>
        </button>
      </div>

      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-slate-100 bg-slate-50/70 px-3 py-1.5">
        <button
          type="button"
          onClick={() => insertSnippet('**', '**', '重点')}
          title={t.toolbarBold}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          <Bold className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.toolbarBold}</span>
        </button>
        <button
          type="button"
          onClick={() => insertSnippet('==', '==', '核心结论')}
          title={t.toolbarHighlight}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          <Highlighter className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.toolbarHighlight}</span>
        </button>
        <button
          type="button"
          onClick={() => insertSnippet('\n> ', '', '金句或关键洞察')}
          title={t.toolbarQuote}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          <Quote className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.toolbarQuote}</span>
        </button>
        <button
          type="button"
          onClick={() => insertSnippet('\n```ts\n', '\n```\n', 'const hello = "MoCard";')}
          title={t.toolbarCode}
          className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-slate-600 hover:bg-white hover:text-slate-900"
        >
          <Code className="h-3.5 w-3.5" />
          <span className="hidden sm:inline">{t.toolbarCode}</span>
        </button>
        <button
          type="button"
          onClick={() => insertSnippet('\n\n---\n\n## ', '', '下一页标题')}
          title={t.toolbarNewSlide}
          className="ml-auto inline-flex items-center gap-1 rounded bg-white px-2 py-1 text-xs font-medium text-slate-700 shadow-2xs ring-1 ring-slate-200/80 hover:bg-slate-50"
        >
          <SplitSquareHorizontal className="h-3.5 w-3.5 text-blue-600" />
          <span>{t.toolbarNewSlide}</span>
        </button>
      </div>

      {/* Textarea */}
      <textarea
        ref={textareaRef}
        data-testid="markdown-editor"
        value={markdown}
        onChange={(e) => onChangeMarkdown(e.target.value)}
        placeholder={t.markdownPlaceholder}
        spellCheck={false}
        className="min-h-[320px] w-full flex-1 resize-none bg-transparent p-4 font-mono text-[13px] leading-relaxed text-slate-800 placeholder:text-slate-400 focus:outline-none lg:min-h-0"
      />

      {/* Slide Quick Jump Strip */}
      {slideCount > 1 && (
        <div className="flex items-center gap-1.5 overflow-x-auto border-t border-slate-100 px-3 py-2">
          {Array.from({ length: slideCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onSelectSlide(idx)}
              className={`shrink-0 rounded-md px-2.5 py-1 text-[11px] font-semibold transition ${
                idx === activeSlideIndex
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              P{idx + 1}
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
