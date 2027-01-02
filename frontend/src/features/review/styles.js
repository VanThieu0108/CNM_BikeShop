// `!` is needed on font and link-color utilities: styles.css sets `font: inherit` on
// buttons and `color: inherit` on links outside any CSS layer, which wins over plain utilities.
const button = 'inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl font-semibold! transition duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-600 active:scale-95 disabled:pointer-events-none disabled:opacity-50';

export const primaryButton = `${button} bg-emerald-700 px-6 py-3 text-white shadow-sm hover:-translate-y-0.5 hover:bg-emerald-800 hover:shadow-lg hover:shadow-emerald-900/20`;
export const secondaryButton = `${button} border border-slate-300 bg-white px-6 py-3 text-slate-700 hover:border-emerald-600 hover:text-emerald-800`;
export const smallPrimaryButton = `${button} bg-emerald-700 px-4 py-2 text-sm! text-white shadow-sm hover:bg-emerald-800 hover:shadow-md`;
export const smallSecondaryButton = `${button} border border-slate-300 bg-white px-4 py-2 text-sm! text-slate-700 hover:border-emerald-600 hover:text-emerald-800`;
export const smallDangerButton = `${button} border border-rose-200 bg-white px-4 py-2 text-sm! text-rose-700 hover:border-rose-400 hover:bg-rose-50`;

export const card = 'rounded-3xl border border-emerald-100 bg-white shadow-sm';
export const field = 'block w-full rounded-xl border border-slate-300 bg-slate-50 px-4 py-3 text-slate-900 transition duration-200 placeholder:text-slate-400 hover:border-emerald-400 focus:border-emerald-600 focus:bg-white focus:outline-none focus:ring-4 focus:ring-emerald-100';
