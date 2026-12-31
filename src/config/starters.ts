export interface StarterDeck {
  id: string;
  label: { zh: string; en: string };
  ratio: '3:4' | '4:5' | '16:9' | '1:1';
  templateId: string;
  content: { zh: string; en: string };
}

export const STARTER_DECKS: StarterDeck[] = [
  {
    id: 'viral-carousel',
    label: { zh: '小红书干货轮播', en: 'Viral Knowledge Carousel' },
    ratio: '3:4',
    templateId: 'xhs-clean-white',
    content: {
      zh: `# 为什么你的长文总没人看？

用 **30 秒** 把枯燥笔记变成 ==高赞图文轮播==

> 信息过载时代，读者先看结构与颜值，再决定是否阅读正文。

#自媒体效率 #知识卡片 #排版技巧

---

## 01 · 黄金前三秒法则

人在刷信息流时，停留时间只有 **1.8 秒**：

- **封面即标题**：字数控制在 12 字以内，核心词高亮
- **单页只讲一件事**：每张卡片控制在 120~180 字
- **视觉留白 30%**：密密麻麻的截屏最容易被直接划走

---

## 02 · 极速工作流

粘贴任意 Markdown 或公众号长文，点击 **智能分页**：

1. 自动识别一级与二级标题拆分成多页
2. 高亮 \`==重点词==\`、引用块与代码块一键美化
3. 直接批量导出 **2x/3x 高清图组** 或多页 PDF

> 所有处理 100% 在本地浏览器完成，绝不上传你的隐私草稿。`,
      en: `# Why Most Great Posts Get Skipped

Turn dense notes into ==scroll-stopping carousels== in 30 seconds.

> Readers judge structure and clarity in 1.8 seconds before reading a single sentence.

#CreatorWorkflow #CarouselDesign #Productivity

---

## 01 · One Idea Per Slide

Crowded screenshots kill engagement. Keep every card focused:

- **Punchy Cover**: Lead with a bold outcome or counter-intuitive hook
- **Scannable Hierarchy**: Mix short bullets, \`==highlights==\`, and callouts
- **Generous Whitespace**: Let typography breathe on mobile screens

---

## 02 · Zero-Friction Workflow

Paste any Markdown draft or long-form note and click **Smart Split**:

1. Auto-splits around headings into balanced slides
2. Renders crisp code blocks, checklists, and quote cards
3. Exports individual **HD PNGs**, a **Batch ZIP**, or a **LinkedIn PDF**

> 100% local in your browser. Zero accounts, zero cloud uploads.`,
    },
  },
  {
    id: 'quote-insight',
    label: { zh: '高颜值金句卡片', en: 'Daily Quote & Insight' },
    ratio: '1:1',
    templateId: 'warm-cream',
    content: {
      zh: `## 今日思考 · Daily Insight

> 真正拉开差距的，从来不是你收藏了多少干货，而是你用极低摩擦把想法 ==发布出去== 的频率。

- 先完成，再完美
- 把复杂留给自己，把清晰留给读者

#个人成长 #每日复盘`,
      en: `## Daily Insight

> What compounds fastest isn't how many notes you save—it's how effortlessly you ==ship clear ideas== every week.

- Clarity beats cleverness
- Publish small, iterate in public

#Writing #IndieMaker`,
    },
  },
  {
    id: 'dev-snippet',
    label: { zh: '开发者代码分享', en: 'Dev Code Card' },
    ratio: '4:5',
    templateId: 'midnight-slate',
    content: {
      zh: `## TypeScript 实用技巧：零依赖离线验签

不需要后端数据库，也能用 WebCrypto **ECDSA P-256** 实现防伪造卡密校验：

\`\`\`ts
const ok = await crypto.subtle.verify(
  { name: 'ECDSA', hash: 'SHA-256' },
  publicKey,
  signature,
  payloadBytes
);
\`\`\`

> 公钥随前端打包，私钥离线保存，零服务器成本即可完成商业化交付。

#TypeScript #WebCrypto #独立开发`,
      en: `## Zero-Backend License Verification in TS

Verify offline Pro license keys securely in the browser using **WebCrypto ECDSA P-256**:

\`\`\`ts
const ok = await crypto.subtle.verify(
  { name: 'ECDSA', hash: 'SHA-256' },
  publicKey,
  signature,
  payloadBytes
);
\`\`\`

> Ship static apps on GitHub Pages or Cloudflare with zero auth server cost.

#TypeScript #WebCrypto #IndieDev`,
    },
  },
  {
    id: 'checklist-review',
    label: { zh: '效率清单与复盘', en: 'Action Checklist' },
    ratio: '3:4',
    templateId: 'minimal-mint',
    content: {
      zh: `## 每周发布前自检清单

确保每一篇图文都具备 ==高转发潜力==：

- [x] 封面标题直击具体痛点或结果
- [x] 重点数据使用高亮标记突出
- [x] 每张卡片不超过 3 个核心要点
- [ ] 文末加上行动号召或互动问题

> 好的排版，是给读者的第一份尊重。

#清单控 #内容创作`,
      en: `## Pre-Publish Creator Checklist

Run this 30-second check before shipping any carousel:

- [x] Cover hook promises a clear, specific takeaway
- [x] Key metrics & takeaways are ==highlighted==
- [x] Max 3 bullet points per slide
- [ ] Final slide includes a clear CTA or question

> Good typography is silent respect for your reader's time.

#Checklist #ContentCreation`,
    },
  },
  {
    id: 'product-launch',
    label: { zh: '产品卖点宣传卡', en: 'Product Feature Card' },
    ratio: '16:9',
    templateId: 'soft-aurora',
    content: {
      zh: `# MoCard 墨卡 · 创作者图文工作台

把任意 Markdown 一键变成 ==小红书 / X / LinkedIn== 高定卡片

- 26 套高定设计师模板，100% 本地隐私处理
- 一键导出 **3x 超清 PNG / 批量 ZIP / 多页 PDF**`,
      en: `# MoCard — Markdown to Carousel Studio

Turn plain text into ==publication-ready visual decks== in seconds.

- 26 curated themes · 100% local privacy · Zero accounts
- Export **3x Ultra-HD PNGs, Batch ZIP, or LinkedIn PDF**`,
    },
  },
];
