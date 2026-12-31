import { describe, expect, it } from 'vitest';
import { CARD_TEMPLATES } from '../config/templates';
import { ASPECT_RATIOS } from '../config/ratios';
import { STARTER_DECKS } from '../config/starters';

describe('Templates, Ratios & Starters Integrity', () => {
  it('provides at least 6 free templates and 20 pro templates with unique IDs', () => {
    const free = CARD_TEMPLATES.filter((t) => t.tier === 'free');
    const pro = CARD_TEMPLATES.filter((t) => t.tier === 'pro');
    expect(free.length).toBeGreaterThanOrEqual(6);
    expect(pro.length).toBeGreaterThanOrEqual(20);

    const ids = new Set(CARD_TEMPLATES.map((t) => t.id));
    expect(ids.size).toBe(CARD_TEMPLATES.length);
  });

  it('every template has bilingual names and categories', () => {
    for (const tpl of CARD_TEMPLATES) {
      expect(tpl.name.zh.length).toBeGreaterThan(0);
      expect(tpl.name.en.length).toBeGreaterThan(0);
      expect(tpl.category.zh.length).toBeGreaterThan(0);
      expect(tpl.category.en.length).toBeGreaterThan(0);
    }
  });

  it('every starter deck references a valid template and ratio', () => {
    const tplIds = new Set(CARD_TEMPLATES.map((t) => t.id));
    const ratioIds = new Set(ASPECT_RATIOS.map((r) => r.id));
    for (const s of STARTER_DECKS) {
      expect(tplIds.has(s.templateId)).toBe(true);
      expect(ratioIds.has(s.ratio)).toBe(true);
      expect(s.content.zh.length).toBeGreaterThan(20);
      expect(s.content.en.length).toBeGreaterThan(20);
    }
  });
});
