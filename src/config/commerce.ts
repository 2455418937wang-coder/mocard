// Central monetization & site configuration for MoCard (墨卡)
// Update domesticCheckoutUrl, overseasCheckoutUrl, and siteUrl once your store listings are live.

export const COMMERCE_CONFIG = {
  brandName: {
    zh: '墨卡 MoCard',
    en: 'MoCard',
  },
  siteUrl: 'https://2455418937wang-coder.github.io/mocard/',
  // Set to your live 爱发电 / 面包多 product URL when ready
  domesticCheckoutUrl: 'https://ifdian.net/item/b330d68c04ca11f2833e525400c8052f',
  // Set to your live Gumroad product URL when ready
  overseasCheckoutUrl: '',
  supportEmail: 'hello@mocard.app',
  pricing: {
    zh: {
      current: '¥19.9',
      original: '¥39.9',
      label: '首发早鸟买断 · 永久使用',
      platformHint: '支持微信 / 支付宝 · 购买后自动发卡密',
    },
    en: {
      current: '$9',
      original: '$19',
      label: 'Early Bird Lifetime Pass',
      platformHint: 'Instant License Key delivery via Gumroad',
    },
  },
} as const;
