import Link from "next/link";

const btn = "inline-flex items-center justify-center gap-2 rounded-lg border px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider transition hover:-translate-y-0.5";
export const button = `${btn} border-brand bg-brand text-sky hover:border-sky hover:bg-sky hover:text-ink`;
export const buttonLine = `${btn} border-brand bg-white text-brand hover:bg-brand hover:text-sky`;
const pill = "inline-flex items-center justify-center rounded-full border px-8 py-3.5 text-xs font-semibold uppercase tracking-widest transition hover:-translate-y-0.5";
export const pillLight = `${pill} border-sky bg-sky text-ink hover:border-white hover:bg-white`;
export const pillGhost = `${pill} border-sky text-sky hover:bg-sky hover:text-ink`;
export const wrap = "mx-auto w-full max-w-[1500px] px-4 sm:px-8 lg:px-12";
export const field = "mt-1 w-full rounded-xl border border-ink/20 bg-white px-4 py-2.5 text-base font-normal focus:outline-2 focus:outline-brand";
export const card = "flex flex-col overflow-hidden rounded-2xl bg-white shadow-[0_8px_24px_rgb(23_23_23/0.06)]";
export const chip = (on) => `rounded-full border px-5 py-2.5 font-display text-xs font-semibold uppercase tracking-wider transition ${on ? "border-brand bg-brand text-sky" : "border-brand bg-white text-brand"}`;
export const kicker = "font-display text-xs font-semibold uppercase tracking-[0.25em] text-brand";

// Centred heading. `accent` is the second, red part of the title.
export function Heading({ kicker: label, title, accent, text, light = false, as: Tag = "h2" }) {
  return (
    <div className={`mx-auto mb-10 max-w-5xl text-center ${light ? "text-white" : ""}`}>
      <p className={`script text-4xl leading-none sm:text-5xl ${light ? "text-white" : "text-brand"}`}>{label}</p>
      <Tag className="text-5xl leading-none sm:text-7xl">{title} {accent}</Tag>
      {text && <p className={`mt-3 ${light ? "text-white/75" : "text-ink/60"}`}>{text}</p>}
    </div>
  );
}

// Left-aligned section heading with a "view all" chip.
export function SectionHead({ kicker: label, title, accent, href, link, light = false }) {
  return (
    <div className={`mb-8 flex flex-wrap items-end justify-between gap-4 ${light ? "text-white" : ""}`}>
      <div>
        <p className={`script text-4xl leading-none sm:text-5xl ${light ? "text-white" : "text-brand"}`}>{label}</p>
        <h2 className="text-5xl leading-none sm:text-7xl">{title} {accent}</h2>
      </div>
      {href && <Link href={href} className={`${chip(false)} !border-sky !bg-sky !text-ink`}>{link} →</Link>}
    </div>
  );
}
