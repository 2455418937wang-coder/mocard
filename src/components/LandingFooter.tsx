import { ShieldCheck } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';

export function LandingFooter() {
  const { t } = useI18n();

  return (
    <footer className="border-t border-slate-200/80 bg-white">
      <div className="mx-auto max-w-[1600px] px-4 py-8 sm:px-6">
        <div className="mb-6 flex items-center gap-2 text-xs font-semibold text-emerald-700">
          <ShieldCheck className="h-4 w-4" />
          <span>{t.footerPrivacy}</span>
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
