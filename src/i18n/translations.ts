export type Locale = 'zh' | 'en';

export interface Translations {
  appTagline: string;
  startersLabel: string;
  ratioLabel: string;
  upgradePro: string;
  proActivated: string;
  editorTitle: string;
  smartSplit: string;
  smartSplitDone: string;
  slidesCount: string;
  slideUnit: string;
  markdownPlaceholder: string;
  toolbarBold: string;
  toolbarHighlight: string;
  toolbarQuote: string;
  toolbarCode: string;
  toolbarNewSlide: string;
  previewPrev: string;
  previewNext: string;
  zoomFit: string;
  tabTemplates: string;
  tabStyle: string;
  tabBrand: string;
  filterAll: string;
  filterFree: string;
  filterPro: string;
  fontFamilyLabel: string;
  fontScaleLabel: string;
  paddingLabel: string;
  showPageNumbers: string;
  showHeaderBadge: string;
  headerBadgePlaceholder: string;
  grainOverlay: string;
  customBgColor: string;
  resetCustomBg: string;
  watermarkSectionTitle: string;
  freeWatermarkNote: string;
  hideWatermarkPro: string;
  customCreatorName: string;
  customCreatorHandle: string;
  uploadAvatar: string;
  clearAvatar: string;
  exportSectionTitle: string;
  exportCurrentPng2x: string;
  exportCurrentPng3x: string;
  exportBatchZip: string;
  exportBatchPdf: string;
  exportingProgress: string;
  proLockHint: string;
  modalTitle: string;
  modalSubtitle: string;
  freeTierTitle: string;
  proTierTitle: string;
  freeFeatures: string[];
  proFeatures: string[];
  buyDomestic: string;
  buyXianyu: string;
  buyOverseas: string;
  checkoutPendingNotice: string;
  activateSectionTitle: string;
  licensePlaceholder: string;
  activateButton: string;
  deactivateButton: string;
  invalidKeyFormat: string;
  invalidKeySignature: string;
  activationSuccess: string;
  activeKeyInfo: string;
  footerPrivacy: string;
  footerEcosystemTitle: string;
  footerAfdianLabel: string;
  footerFaqTitle: string;
  faqs: { q: string; a: string }[];
  defaultCreatorBadge: string;
  madeWithWatermark: string;
}

export const TRANSLATIONS: Record<Locale, Translations> = {
  zh: {
    appTagline: '纯本地 Markdown 图文卡片工坊',
    startersLabel: '爆款示例',
    ratioLabel: '画幅比例',
    upgradePro: '解锁 Pro 买断',
    proActivated: 'PRO 已激活',
    editorTitle: 'Markdown 编辑器',
    smartSplit: '智能一键分页',
    smartSplitDone: '已智能拆分为多页卡片',
    slidesCount: '共',
    slideUnit: '页',
    markdownPlaceholder: '在这里输入或粘贴你的笔记、文案、Markdown…\n用 --- 单独一行分隔多页卡片',
    toolbarBold: '加粗',
    toolbarHighlight: '高亮',
    toolbarQuote: '引用',
    toolbarCode: '代码',
    toolbarNewSlide: '分页 ---',
    previewPrev: '上一页',
    previewNext: '下一页',
    zoomFit: '自适应缩放',
    tabTemplates: '模板库',
    tabStyle: '排版微调',
    tabBrand: '品牌与水印',
    filterAll: '全部 (26)',
    filterFree: '免费 (6)',
    filterPro: 'Pro (20)',
    fontFamilyLabel: '字体风格',
    fontScaleLabel: '字号缩放',
    paddingLabel: '内边距留白',
    showPageNumbers: '显示页码角标 (01/03)',
    showHeaderBadge: '显示顶部标签栏',
    headerBadgePlaceholder: '例如：深度思考 · 2026',
    grainOverlay: '胶片质感噪点',
    customBgColor: '自定义外背景色',
    resetCustomBg: '恢复模板默认',
    watermarkSectionTitle: '角标与个人品牌',
    freeWatermarkNote: '免费版导出将保留精致的「墨卡 MoCard」底部角标；升级 Pro 可一键去水印或替换为你的专属博主名片。',
    hideWatermarkPro: '完全隐藏角标（极简无水印）',
    customCreatorName: '博主昵称 / 品牌名',
    customCreatorHandle: '账号 ID / 个人简介',
    uploadAvatar: '上传头像',
    clearAvatar: '清除头像',
    exportSectionTitle: '高清导出',
    exportCurrentPng2x: '导出当前页 (2x 高清 PNG)',
    exportCurrentPng3x: '导出当前页 (3x 超清 PNG)',
    exportBatchZip: '批量导出全部卡片 (ZIP)',
    exportBatchPdf: '导出多页轮播 (PDF)',
    exportingProgress: '正在渲染导出',
    proLockHint: '此模板或导出功能属于 Pro 买断版（可先预览效果，升级后立即导出）',
    modalTitle: '升级墨卡 MoCard Pro · 全家桶永久买断',
    modalSubtitle: '一张卡密解锁全部 4 款专业工具（图文卡片 + 截图美化 + 双语简历 + 报价发票），永久本地离线使用。',
    freeTierTitle: '免费版 Free',
    proTierTitle: '4 合 1 全能 Pro · 买断制',
    freeFeatures: [
      '4 款核心工具全部免费体验与基础导出',
      '图文卡片：6 套模板 + 智能分页 + 2x PNG',
      '截图美化：4 套设备壳 + 2x PNG 导出',
      '双语简历 & 报价发票：实时预览 + A4 PDF',
    ],
    proFeatures: [
      '图文卡片：解锁 26+ 高定模板 + 批量 ZIP/PDF + 去水印',
      '截图美化：毛玻璃/手机壳 + 3D 透视 + 3x 超清无水印',
      '双语简历：高管衬线/双栏极客模板 + 无水印 A4 PDF',
      '报价发票：黑金商务主题 + 自定义 Logo + 无水印 PDF',
      '一次买断永久有效，后续新增工具自动包含',
    ],
    buyDomestic: '爱发电自助买断（¥19.9 · 微信支付宝）',
    buyXianyu: '闲鱼担保特惠（¥14.9 · 支付宝直拍）',
    buyOverseas: '海外购买（Gumroad · Card / PayPal）',
    checkoutPendingNotice: '商店收款链接即将上线（配置完成后即可跳转自动发货）',
    activateSectionTitle: '已有卡密？输入 License Key 立即激活',
    licensePlaceholder: '粘贴 MOCARD-PRO-... 卡密',
    activateButton: '验证并激活',
    deactivateButton: '退出当前激活',
    invalidKeyFormat: '卡密格式不正确，请确认完整复制了 MOCARD-PRO- 开头的密钥。',
    invalidKeySignature: '卡密签名校验未通过，请检查是否多字或漏字。',
    activationSuccess: '激活成功！所有 Pro 模板与批量导出已永久解锁。',
    activeKeyInfo: '当前已激活序列号',
    footerPrivacy: '100% 浏览器本地运行 · 你的草稿与图片永远不会离开你的设备',
    footerEcosystemTitle: '墨卡纯本地开源工具矩阵（零上传 · 免费直用）',
    footerAfdianLabel: '官方爱发电主页：ifdian.net/a/mocard',
    footerFaqTitle: '常见问题',
    faqs: [
      {
        q: '为什么不需要注册登录？我的数据安全吗？',
        a: '墨卡所有排版渲染、字体打包、PNG/ZIP/PDF 导出和卡密验签全部在你的浏览器本地完成，没有任何后端服务器收集你的文案。',
      },
      {
        q: '购买 Pro 后如何收到卡密？换电脑还能用吗？',
        a: '在爱发电/面包多或 Gumroad 付款后，系统会自动发送 MOCARD-PRO- 开头的永久卡密。妥善保存该卡密，更换浏览器或电脑时重新粘贴即可激活。',
      },
      {
        q: '支持哪些平台尺寸？',
        a: '内置小红书 3:4、Instagram/LinkedIn 4:5、方形 1:1、X/公众号封面 16:9、竖屏海报 9:16 以及自适应长图模式。',
      },
    ],
    defaultCreatorBadge: 'DAILY NOTES',
    madeWithWatermark: 'Made with 墨卡 MoCard',
  },
  en: {
    appTagline: '100% Local Markdown-to-Carousel Studio',
    startersLabel: 'Templates & Starters',
    ratioLabel: 'Aspect Ratio',
    upgradePro: 'Get Pro Lifetime',
    proActivated: 'PRO ACTIVE',
    editorTitle: 'Markdown Editor',
    smartSplit: 'Smart Split',
    smartSplitDone: 'Auto-split into carousel slides',
    slidesCount: 'Slides:',
    slideUnit: '',
    markdownPlaceholder: 'Write or paste your Markdown / article here...\nUse --- on a new line to split slides',
    toolbarBold: 'Bold',
    toolbarHighlight: 'Highlight',
    toolbarQuote: 'Quote',
    toolbarCode: 'Code',
    toolbarNewSlide: 'Split ---',
    previewPrev: 'Prev',
    previewNext: 'Next',
    zoomFit: 'Auto-fit Zoom',
    tabTemplates: 'Themes',
    tabStyle: 'Typography',
    tabBrand: 'Brand & Mark',
    filterAll: 'All (26)',
    filterFree: 'Free (6)',
    filterPro: 'Pro (20)',
    fontFamilyLabel: 'Font Family',
    fontScaleLabel: 'Font Scale',
    paddingLabel: 'Card Padding',
    showPageNumbers: 'Show Page Numbers (01/03)',
    showHeaderBadge: 'Show Top Badge',
    headerBadgePlaceholder: 'e.g. INSIGHTS · 2026',
    grainOverlay: 'Subtle Film Grain',
    customBgColor: 'Custom Outer Backdrop',
    resetCustomBg: 'Reset Default',
    watermarkSectionTitle: 'Watermark & Creator Branding',
    freeWatermarkNote: 'Free exports include a minimal "Made with MoCard" mark. Pro lets you hide it or replace it with your own handle & avatar.',
    hideWatermarkPro: 'Hide watermark completely (Clean export)',
    customCreatorName: 'Creator Name / Brand',
    customCreatorHandle: 'Handle / Website / Tagline',
    uploadAvatar: 'Upload Avatar',
    clearAvatar: 'Remove',
    exportSectionTitle: 'Export',
    exportCurrentPng2x: 'Export Slide (2x HD PNG)',
    exportCurrentPng3x: 'Export Slide (3x Ultra-HD PNG)',
    exportBatchZip: 'Export All Slides (ZIP)',
    exportBatchPdf: 'Export Multi-Page Deck (PDF)',
    exportingProgress: 'Rendering',
    proLockHint: 'Pro theme or export selected — preview freely, unlock Pro to export.',
    modalTitle: 'Upgrade to MoCard Pro · All-in-One Lifetime Pass',
    modalSubtitle: 'One license key unlocks all 4 local-first tools (Cards + Mockup + Resume + Invoice) forever.',
    freeTierTitle: 'Free Forever',
    proTierTitle: 'All-in-One Pro Lifetime',
    freeFeatures: [
      'Full access to all 4 creator & maker tools',
      'Cards: 6 themes + Smart Split + 2x PNG',
      'Mockup: 4 device frames + 2x HD PNG',
      'Resume & Invoice: Live A4 preview + PDF export',
    ],
    proFeatures: [
      'Cards: All 26+ themes, Batch ZIP/PDF & Custom Branding',
      'Mockup: Glass/Mobile frames, 3D tilt & 3x clean PNG',
      'Resume: Executive & Two-Column themes + Clean A4 PDF',
      'Invoice: Executive dark header, Custom Logo & Clean PDF',
      'One-time payment — zero subscriptions forever',
    ],
    buyDomestic: 'China Checkout (WeChat / Alipay)',
    buyXianyu: 'Xianyu Direct Deal (¥14.9 · Alipay)',
    buyOverseas: 'Get Pro on Gumroad (Card / PayPal)',
    checkoutPendingNotice: 'Checkout link will be enabled once store listing is connected.',
    activateSectionTitle: 'Already have a License Key? Activate below',
    licensePlaceholder: 'Paste your MOCARD-PRO-... key',
    activateButton: 'Activate Pro',
    deactivateButton: 'Deactivate Key',
    invalidKeyFormat: 'Invalid key format. Make sure it starts with MOCARD-PRO-.',
    invalidKeySignature: 'Signature verification failed. Check for missing characters.',
    activationSuccess: 'Pro unlocked! All 26 themes and batch exports are ready.',
    activeKeyInfo: 'Active Serial',
    footerPrivacy: '100% local in your browser · Your drafts never leave your device',
    footerEcosystemTitle: 'MoCard Local-First Ecosystem (Zero Uploads · Free to Use)',
    footerAfdianLabel: 'Creator Page (Afdian)',
    footerFaqTitle: 'FAQ',
    faqs: [
      {
        q: 'Why is there no login or cloud account?',
        a: 'MoCard runs entirely in your browser. Markdown parsing, PNG/ZIP/PDF rendering, and ECDSA license verification happen locally with zero server tracking.',
      },
      {
        q: 'How do I receive and reuse my Pro key?',
        a: 'After checkout on Gumroad (or domestic store), you receive an instant MOCARD-PRO- license key. Keep it safe—you can re-enter it on any browser or device.',
      },
      {
        q: 'What export formats are supported?',
        a: 'Free supports 2x HD PNG per slide. Pro adds 3x Ultra-HD PNG, Batch ZIP of all slides, and crisp multi-page PDF decks ideal for LinkedIn carousels.',
      },
    ],
    defaultCreatorBadge: 'DAILY NOTES',
    madeWithWatermark: 'Made with MoCard',
  },
};
