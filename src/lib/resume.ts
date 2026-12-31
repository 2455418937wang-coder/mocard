export type ResumeTemplateId = 'classic' | 'modern' | 'executive' | 'tech-split';

export interface ResumeExperience {
  id: string;
  role: string;
  company: string;
  period: string;
  bullets: string;
}

export interface ResumeEducation {
  id: string;
  school: string;
  degree: string;
  period: string;
}

export interface ResumeData {
  name: string;
  title: string;
  email: string;
  phone: string;
  location: string;
  website: string;
  summary: string;
  skills: string;
  experiences: ResumeExperience[];
  education: ResumeEducation[];
}

export const RESUME_TEMPLATES: {
  id: ResumeTemplateId;
  tier: 'free' | 'pro';
  name: { zh: string; en: string };
}[] = [
  { id: 'classic', tier: 'free', name: { zh: '经典单栏 ATS', en: 'Classic ATS' } },
  { id: 'modern', tier: 'free', name: { zh: '现代科技感', en: 'Modern Accent' } },
  { id: 'executive', tier: 'pro', name: { zh: '高管衬线风', en: 'Executive Serif' } },
  { id: 'tech-split', tier: 'pro', name: { zh: '双栏极客风', en: 'Tech Two-Column' } },
];

export const DEFAULT_RESUME_ZH: ResumeData = {
  name: '林思远',
  title: '资深全栈工程师 / 技术负责人',
  email: 'linsiyuan@example.com',
  phone: '138-0013-8000',
  location: '上海 / 远程',
  website: 'github.com/linsiyuan',
  summary:
    '6 年 Web 与云原生产品研发经验，主导过日活 50 万+ SaaS 平台架构演进。擅长 TypeScript、React、Node.js 与高并发性能优化，注重工程质量与商业交付。',
  skills: 'TypeScript, React 19, Next.js, Node.js, PostgreSQL, Redis, Docker, Tailwind CSS',
  experiences: [
    {
      id: 'exp-1',
      role: '高级前端架构师',
      company: '星云科技 Nebula Tech',
      period: '2023.04 — 至今',
      bullets:
        '主导核心编辑器引擎重构，首屏加载时间降低 48%，年化留存率提升 12%\n设计零后端离线插件授权架构，支持数万创作者本地实时渲染导出\n建立自动化 E2E 与视觉回归体系，线上 P0 故障率下降 70%',
    },
    {
      id: 'exp-2',
      role: '全栈开发工程师',
      company: '蓝海互联 BlueOcean',
      period: '2020.07 — 2023.03',
      bullets:
        '负责多租户企业工作台与计费系统开发，支撑 1,200+ 付费团队稳定运行\n优化 Webpack/Vite 构建管线，团队 CI/CD 平均发布耗时从 14 分钟降至 3 分钟',
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: '浙江大学',
      degree: '计算机科学与技术 · 本科',
      period: '2016.09 — 2020.06',
    },
  ],
};

export const DEFAULT_RESUME_EN: ResumeData = {
  name: 'Alex Chen',
  title: 'Senior Full-Stack Engineer',
  email: 'alex.chen@example.com',
  phone: '+1 (415) 555-0192',
  location: 'San Francisco / Remote',
  website: 'github.com/alexchen',
  summary:
    'Product-minded engineer with 6+ years building high-craft SaaS applications and developer tools. Specialized in TypeScript, React, Node.js, and zero-latency client-side architectures.',
  skills: 'TypeScript, React 19, Next.js, Node.js, PostgreSQL, GraphQL, Tailwind CSS, Playwright',
  experiences: [
    {
      id: 'exp-1',
      role: 'Staff Frontend Engineer',
      company: 'Linearity Labs',
      period: '2023 — Present',
      bullets:
        'Architected local-first canvas rendering engine serving 400k+ monthly creators, cutting TTFB by 52%\nDesigned cryptographic offline licensing and batch PDF/PNG export pipeline\nMentored 6 engineers and reduced production UI regressions by 70% via Playwright E2E',
    },
    {
      id: 'exp-2',
      role: 'Full-Stack Software Engineer',
      company: 'CloudScale Inc.',
      period: '2020 — 2023',
      bullets:
        'Built multi-currency billing & invoicing modules powering $4M+ ARR across 1,200 B2B teams\nMigrated legacy build tooling to Vite, reducing CI build duration from 12m to 2.5m',
    },
  ],
  education: [
    {
      id: 'edu-1',
      school: 'University of California, Berkeley',
      degree: 'B.S. in Electrical Engineering & Computer Sciences',
      period: '2016 — 2020',
    },
  ],
};
