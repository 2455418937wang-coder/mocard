export type ToolId = 'cards' | 'shot' | 'resume' | 'invoice';

export const SUITE_TOOLS: {
  id: ToolId;
  hash: string;
  label: { zh: string; en: string };
  title: { zh: string; en: string };
}[] = [
  {
    id: 'cards',
    hash: '#/cards',
    label: { zh: '图文卡片', en: 'Cards' },
    title: {
      zh: '墨卡 MoCard — Markdown 图文卡片与知识轮播工坊',
      en: 'MoCard — Markdown to Carousel Card Studio',
    },
  },
  {
    id: 'shot',
    hash: '#/shot',
    label: { zh: '截图美化', en: 'Mockup' },
    title: {
      zh: '墨卡 Mockup — 产品截图与宣传图美化器',
      en: 'MoCard Mockup — Screenshot & Device Frame Studio',
    },
  },
  {
    id: 'resume',
    hash: '#/resume',
    label: { zh: '双语简历', en: 'Resume' },
    title: {
      zh: '墨卡 Resume — 中英双语 ATS 极简简历工坊',
      en: 'MoCard Resume — Bilingual ATS Resume Builder',
    },
  },
  {
    id: 'invoice',
    hash: '#/invoice',
    label: { zh: '报价发票', en: 'Invoice' },
    title: {
      zh: '墨卡 Invoice — 自由职业双语报价单与发票生成器',
      en: 'MoCard Invoice — Freelance Quote & Invoice Generator',
    },
  },
];

export function parseToolFromHash(hash: string): ToolId {
  const clean = hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (clean === 'shot' || clean === 'resume' || clean === 'invoice') {
    return clean;
  }
  return 'cards';
}
