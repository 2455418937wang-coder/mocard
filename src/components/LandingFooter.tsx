import { ExternalLink, ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

const ECOSYSTEM_LINKS = [
  {
    name: 'LocalPDF & Image Studio',
    url: 'https://2455418937wang-coder.github.io/localpdf-studio/',
    zhDesc: '身份证水印 / PDF 合并拆分 / 证件照换底',
    enDesc: 'Local ID Watermark / PDF Merge & Split / ID Photo',
  },
  {
    name: 'PrintCalc 省纸拼版打印',
    url: 'https://2455418937wang-coder.github.io/printcalc-studio/',
    zhDesc: '2合1 / 4合1 省纸拼版与黑白打印算价',
    enDesc: '2-up / 4-up PDF Imposition & Print Calculator',
  },
  {
    name: 'IndieLaunch 落地页模板',
    url: 'https://2455418937wang-coder.github.io/indielaunch/',
    zhDesc: '4 套 MIT 开源高转化落地页 Demo',
    enDesc: '4 MIT Open-Source High-Converting Landing Templates',
  },
  {
    name: '求职与独立开发效率包',
    url: 'https://2455418937wang-coder.github.io/dev-career-pack/',
    zhDesc: 'ATS 简历体检 & 外包报价脚本套件',
    enDesc: 'ATS Resume Matcher & Freelance Quote Toolkit',
  },
  {
    name: '墨卡工坊标准化微外包',
    url: 'https://2455418937wang-coder.github.io/dev-service-studio/',
    zhDesc: '¥19.9 起 24h 交付微外包服务',
    enDesc: '24h Fixed-Scope Dev & Design Micro-Services',
  },
  {
    name: 'SnapCard Clipper',
    url: 'https://github.com/2455418937wang-coder/snapcard-clipper',
    zhDesc: '浏览器划词金句卡 & Markdown 剪藏扩展',
    enDesc: 'Browser Quote Card & Clean Markdown Clipper',
  },
  {
    name: 'CodeShot & DocCard',
    url: 'https://github.com/2455418937wang-coder/codeshot-doccard',
    zhDesc: 'VS Code 代码截图 & 文档轮播扩展',
    enDesc: 'VS Code Code Screenshot & Doc Carousel Extension',
  },
] as const;

export function LandingFooter() {
  const { t, locale } = useI18n();

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700">
            <ShieldCheck className="h-4 w-4" />
            <span>{t.footerPrivacy}</span>
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-600">
            <a
              href="https://ifdian.net/a/mocard"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 hover:underline"
            >
              {t.footerAfdianLabel}
            </a>
            <a
              href="https://github.com/2455418937wang-coder/mocard"
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-slate-900 hover:underline"
            >
              GitHub
            </a>
          </div>
        </div>

        <div className="mb-6 rounded-xl border border-slate-200/80 bg-slate-50/70 p-4">
          <div className="mb-2.5 text-xs font-bold text-slate-800">{t.footerEcosystemTitle}</div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
            {ECOSYSTEM_LINKS.map((item) => (
              <a
                key={item.url}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col justify-between rounded-lg border border-slate-200/80 bg-white px-3 py-2 text-xs transition hover:border-slate-300 hover:shadow-xs"
              >
                <span className="flex items-center justify-between gap-1 font-semibold text-slate-800 group-hover:text-indigo-600">
                  {item.name}
                  <ExternalLink className="h-3 w-3 shrink-0 opacity-60 group-hover:opacity-100" />
                </span>
                <span className="mt-0.5 text-[11px] leading-snug text-slate-500">
                  {locale === 'zh' ? item.zhDesc : item.enDesc}
                </span>
              </a>
            ))}
          </div>
        </div>

        <h3 className="mb-4 text-sm font-bold text-slate-900">{t.footerFaqTitle}</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {t.faqs.map((item, idx) => (
            <div key={idx} className="rounded-xl border border-slate-200/80 bg-slate-50/60 p-4">
              <div className="mb-1.5 text-xs font-bold text-slate-800">{item.q}</div>
              <p className="text-xs leading-relaxed text-slate-600">{item.a}</p>
            </div>
          ))}
        </div>
      </div>
    </footer>
  );
}
