export type AspectRatioId = '3:4' | '4:5' | '1:1' | '16:9' | '9:16' | 'auto';

export interface AspectRatioSpec {
  id: AspectRatioId;
  label: { zh: string; en: string };
  platformHint: { zh: string; en: string };
  /** Logical design width in CSS px (export at 2x = 1080px+ or 3x = 1620px+) */
  designWidth: number;
  /** Logical design height in CSS px (null for auto-height long card) */
  designHeight: number | null;
}

export const ASPECT_RATIOS: AspectRatioSpec[] = [
  {
    id: '3:4',
    label: { zh: '3:4 小红书', en: '3:4 RedNote' },
    platformHint: { zh: '1080 × 1440 px · 小红书黄金比例', en: '1080 × 1440 px · RedNote / Portrait' },
    designWidth: 540,
    designHeight: 720,
  },
  {
    id: '4:5',
    label: { zh: '4:5 社媒轮播', en: '4:5 Carousel' },
    platformHint: { zh: '1080 × 1350 px · LinkedIn / IG', en: '1080 × 1350 px · LinkedIn / Instagram' },
    designWidth: 540,
    designHeight: 675,
  },
  {
    id: '1:1',
    label: { zh: '1:1 方形图文', en: '1:1 Square' },
    platformHint: { zh: '1080 × 1080 px · 朋友圈 / X', en: '1080 × 1080 px · Square Post' },
    designWidth: 540,
    designHeight: 540,
  },
  {
    id: '16:9',
    label: { zh: '16:9 横版封面', en: '16:9 Landscape' },
    platformHint: { zh: '1600 × 900 px · X / 公众号 / 封面', en: '1600 × 900 px · X / Twitter / Hero' },
    designWidth: 800,
    designHeight: 450,
  },
  {
    id: '9:16',
    label: { zh: '9:16 竖屏海报', en: '9:16 Story' },
    platformHint: { zh: '1080 × 1920 px · 快拍 / 手机壁纸', en: '1080 × 1920 px · Stories / Reels' },
    designWidth: 540,
    designHeight: 960,
  },
  {
    id: 'auto',
    label: { zh: '长图自适应', en: 'Auto Long Card' },
    platformHint: { zh: '1080 px 宽 · 高度随内容自动延展', en: '1080 px wide · Dynamic height' },
    designWidth: 540,
    designHeight: null,
  },
];

export function getRatioSpec(id: AspectRatioId): AspectRatioSpec {
  return ASPECT_RATIOS.find((r) => r.id === id) ?? ASPECT_RATIOS[0];
}
