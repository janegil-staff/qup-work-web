// src/components/AppButtons.jsx
// Links to the app in the stores, once they are there (set the URLs in .env).
const IOS = process.env.NEXT_PUBLIC_APP_STORE_URL;
const ANDROID = process.env.NEXT_PUBLIC_PLAY_STORE_URL;

export function AppButtons({ t, dark = false }) {
  const style = `inline-flex min-h-12 items-center rounded-lg px-5 font-semibold ${dark ? "bg-white text-slate-900 hover:bg-slate-100" : "bg-slate-900 text-white hover:bg-slate-700"}`;
  const soon = `inline-flex min-h-12 items-center rounded-lg px-5 font-semibold opacity-60 ${dark ? "border border-slate-600 text-slate-300" : "border border-slate-300 text-slate-500"}`;
  return (
    <div className="flex flex-wrap gap-3">
      {IOS ? <a href={IOS} className={style}>{t.apps.ios}</a> : <span className={soon}>{t.apps.ios} · {t.apps.soon}</span>}
      {ANDROID ? <a href={ANDROID} className={style}>{t.apps.android}</a> : <span className={soon}>{t.apps.android} · {t.apps.soon}</span>}
    </div>
  );
}
