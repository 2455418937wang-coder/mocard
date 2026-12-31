export type InlineSpan =
  | { type: 'text'; text: string }
  | { type: 'bold'; text: string }
  | { type: 'italic'; text: string }
  | { type: 'code'; text: string }
  | { type: 'highlight'; text: string };

export type CardBlock =
  | { type: 'h1'; spans: InlineSpan[] }
  | { type: 'h2'; spans: InlineSpan[] }
  | { type: 'h3'; spans: InlineSpan[] }
  | { type: 'paragraph'; spans: InlineSpan[] }
  | { type: 'quote'; spans: InlineSpan[] }
  | { type: 'bulletList'; items: InlineSpan[][] }
  | { type: 'orderedList'; items: InlineSpan[][] }
  | { type: 'checklist'; items: { checked: boolean; spans: InlineSpan[] }[] }
  | { type: 'code'; language: string; code: string }
  | { type: 'tags'; tags: string[] }
  | { type: 'divider' };

export interface ParsedSlide {
  index: number;
  isCover: boolean;
  blocks: CardBlock[];
}

/** Parse inline formatting safely into AST spans (zero HTML injection) */
export function parseInlineSpans(input: string): InlineSpan[] {
  const spans: InlineSpan[] = [];
  const tokenRegex = /(\*\*[^*]+\*\*|==[^=]+==|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      spans.push({ type: 'text', text: input.slice(lastIndex, match.index) });
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      spans.push({ type: 'bold', text: token.slice(2, -2) });
    } else if (token.startsWith('==') && token.endsWith('==')) {
      spans.push({ type: 'highlight', text: token.slice(2, -2) });
    } else if (token.startsWith('`') && token.endsWith('`')) {
      spans.push({ type: 'code', text: token.slice(1, -1) });
    } else if (token.startsWith('*') && token.endsWith('*')) {
      spans.push({ type: 'italic', text: token.slice(1, -1) });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < input.length) {
    spans.push({ type: 'text', text: input.slice(lastIndex) });
  }
  return spans.length > 0 ? spans : [{ type: 'text', text: input }];
}

export function splitSlides(markdown: string): string[] {
  const normalized = markdown.replace(/\r\n/g, '\n');
  const lines = normalized.split('\n');
  const slides: string[] = [];
  let current: string[] = [];
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      current.push(line);
      continue;
    }
    if (!inFence && /^-{3,}$/.test(trimmed)) {
      const chunk = current.join('\n').trim();
      if (chunk.length > 0) {
        slides.push(chunk);
      }
      current = [];
      continue;
    }
    current.push(line);
  }

  const last = current.join('\n').trim();
  if (last.length > 0 || slides.length === 0) {
    slides.push(last);
  }

  return slides;
}

export function parseSlideBlocks(slideText: string, index: number): ParsedSlide {
  const lines = slideText.replace(/\r\n/g, '\n').split('\n');
  const blocks: CardBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i++;
      continue;
    }

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const language = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      if (i < lines.length) i++; // skip closing fence
      blocks.push({ type: 'code', language, code: codeLines.join('\n') });
      continue;
    }

    // Divider (***)
    if (/^\*{3,}$/.test(trimmed)) {
      blocks.push({ type: 'divider' });
      i++;
      continue;
    }

    // Headings
    if (trimmed.startsWith('# ')) {
      blocks.push({ type: 'h1', spans: parseInlineSpans(trimmed.slice(2).trim()) });
      i++;
      continue;
    }
    if (trimmed.startsWith('## ')) {
      blocks.push({ type: 'h2', spans: parseInlineSpans(trimmed.slice(3).trim()) });
      i++;
      continue;
    }
    if (trimmed.startsWith('### ')) {
      blocks.push({ type: 'h3', spans: parseInlineSpans(trimmed.slice(4).trim()) });
      i++;
      continue;
    }

    // Tag row: "Tags: #a #b" or pure hashtag line "#a #b"
    if (/^(?:tags?:\s*)?(?:#[^\s#]+\s*)+$/i.test(trimmed)) {
      const tags = trimmed.match(/#[^\s#]+/g) ?? [];
      if (tags.length > 0) {
        blocks.push({ type: 'tags', tags });
        i++;
        continue;
      }
    }

    // Blockquote
    if (trimmed.startsWith('>')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ''));
        i++;
      }
      blocks.push({ type: 'quote', spans: parseInlineSpans(quoteLines.join(' ')) });
      continue;
    }

    // Checklist (- [ ] or - [x])
    if (/^[-*]\s+\[[ xX]\]\s+/.test(trimmed)) {
      const items: { checked: boolean; spans: InlineSpan[] }[] = [];
      while (i < lines.length && /^[-*]\s+\[[ xX]\]\s+/.test(lines[i].trim())) {
        const t = lines[i].trim();
        const checked = /^[-*]\s+\[[xX]\]/.test(t);
        const text = t.replace(/^[-*]\s+\[[ xX]\]\s+/, '');
        items.push({ checked, spans: parseInlineSpans(text) });
        i++;
      }
      blocks.push({ type: 'checklist', items });
      continue;
    }

    // Bullet list
    if (/^[-*+]\s+/.test(trimmed)) {
      const items: InlineSpan[][] = [];
      while (
        i < lines.length &&
        /^[-*+]\s+/.test(lines[i].trim()) &&
        !/^[-*]\s+\[[ xX]\]\s+/.test(lines[i].trim())
      ) {
        items.push(parseInlineSpans(lines[i].trim().replace(/^[-*+]\s+/, '')));
        i++;
      }
      blocks.push({ type: 'bulletList', items });
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: InlineSpan[][] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(parseInlineSpans(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i++;
      }
      blocks.push({ type: 'orderedList', items });
      continue;
    }

    // Paragraph (coalesce consecutive plain lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !lines[i].trim().startsWith('#') &&
      !lines[i].trim().startsWith('>') &&
      !lines[i].trim().startsWith('```') &&
      !/^[-*+]\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^\*{3,}$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', spans: parseInlineSpans(paraLines.join('\n')) });
    }
  }

  const hasH1 = blocks.some((b) => b.type === 'h1');
  return {
    index,
    isCover: hasH1,
    blocks,
  };
}

export function parseDeck(markdown: string): ParsedSlide[] {
  return splitSlides(markdown).map((chunk, idx) => parseSlideBlocks(chunk, idx));
}

/**
 * Smart Auto-Paginate: takes a long raw article/note (with or without ---)
 * and splits it cleanly into balanced carousel slides.
 */
export function smartAutoPaginate(rawText: string): string {
  const cleaned = rawText
    .replace(/\r\n/g, '\n')
    .replace(/\n-{3,}\n/g, '\n\n')
    .trim();

  if (!cleaned) return '';

  // Estimate language density (CJK characters need smaller char budget per slide)
  const cjkCount = (cleaned.match(/[\u4e00-\u9fff]/g) ?? []).length;
  const isCjkDominant = cjkCount > cleaned.length * 0.15;
  const maxChars = isCjkDominant ? 220 : 520;

  // Split into logical paragraphs / blocks (keeping fenced code blocks intact)
  const lines = cleaned.split('\n');
  const units: string[] = [];
  let buf: string[] = [];
  let inFence = false;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith('```')) {
      inFence = !inFence;
      buf.push(line);
      continue;
    }
    if (!inFence && trimmed === '') {
      if (buf.length > 0) {
        units.push(buf.join('\n'));
        buf = [];
      }
      continue;
    }
    // Start a new unit on headings
    if (!inFence && /^#{1,2}\s+/.test(trimmed) && buf.length > 0) {
      units.push(buf.join('\n'));
      buf = [line];
      continue;
    }
    buf.push(line);
  }
  if (buf.length > 0) {
    units.push(buf.join('\n'));
  }

  const slides: string[] = [];
  let currentSlide: string[] = [];
  let currentLen = 0;

  for (const unit of units) {
    const isH1 = /^#\s+/.test(unit.trim());
    const isH2 = /^##\s+/.test(unit.trim());

    if (isH1 && currentSlide.length > 0) {
      slides.push(currentSlide.join('\n\n'));
      currentSlide = [unit];
      currentLen = unit.length;
      continue;
    }

    if (currentSlide.length > 0 && (isH2 || currentLen + unit.length > maxChars)) {
      slides.push(currentSlide.join('\n\n'));
      currentSlide = [unit];
      currentLen = unit.length;
      continue;
    }

    currentSlide.push(unit);
    currentLen += unit.length;

    // If first unit is a cover H1 + short subtitle, keep cover punchy
    if (slides.length === 0 && isH1 && currentLen > 90) {
      slides.push(currentSlide.join('\n\n'));
      currentSlide = [];
      currentLen = 0;
    }
  }

  if (currentSlide.length > 0) {
    slides.push(currentSlide.join('\n\n'));
  }

  return slides.join('\n\n---\n\n');
}
