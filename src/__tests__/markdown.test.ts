import { describe, expect, it } from 'vitest';
import { parseDeck, parseInlineSpans, smartAutoPaginate, splitSlides } from '../lib/markdown';

describe('Markdown & Slide Engine', () => {
  it('splits slides by --- without splitting inside fenced code blocks', () => {
    const md = `# Cover

---

\`\`\`md
---
not a slide break
---
\`\`\`

---

## End`;
    const slides = splitSlides(md);
    expect(slides).toHaveLength(3);
    expect(slides[1]).toContain('not a slide break');
  });

  it('parses headings, highlights, quotes, checklists, code blocks, and tags', () => {
    const md = `# Title ==Hero==

> Important insight

- [x] Done task
- [ ] Open task

\`\`\`ts
const x = 1;
\`\`\`

#tag1 #tag2`;
    const deck = parseDeck(md);
    expect(deck).toHaveLength(1);
    expect(deck[0].isCover).toBe(true);
    const types = deck[0].blocks.map((b) => b.type);
    expect(types).toEqual(['h1', 'quote', 'checklist', 'code', 'tags']);
  });

  it('treats raw HTML tags as plain text (XSS-safe)', () => {
    const spans = parseInlineSpans('<script>alert(1)</script> **bold**');
    expect(spans[0]).toEqual({ type: 'text', text: '<script>alert(1)</script> ' });
    expect(spans[1]).toEqual({ type: 'bold', text: 'bold' });
  });

  it('smartAutoPaginate splits long Chinese and English text into multiple slides', () => {
    const zhLong = `# 标题\n\n第一段话。${'内容'.repeat(60)}\n\n## 第二部分\n\n${'干货'.repeat(80)}`;
    const zhPaginated = smartAutoPaginate(zhLong);
    expect(zhPaginated.split('---').length).toBeGreaterThanOrEqual(2);

    const enLong = `# Cover\n\n${'Word '.repeat(120)}\n\n## Section Two\n\n${'More '.repeat(120)}`;
    const enPaginated = smartAutoPaginate(enLong);
    expect(enPaginated.split('---').length).toBeGreaterThanOrEqual(2);
  });
});
