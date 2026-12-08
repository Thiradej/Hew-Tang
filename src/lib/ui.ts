// Shared Tailwind class strings for the navy theme, so every page looks the same

export const card = 'bg-white border border-line rounded-2xl';

const buttonBase =
  'inline-flex items-center justify-center gap-2 h-10 px-4 rounded-xl text-[14px] font-medium transition-colors ' +
  'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-navy disabled:opacity-60 disabled:cursor-not-allowed';

export const buttonPrimary = `${buttonBase} bg-navy text-white hover:bg-navy-hover`;
export const buttonSecondary = `${buttonBase} bg-white text-slate-900 border border-line hover:bg-slate-50`;
export const buttonDanger = `${buttonBase} bg-white text-red-700 border border-red-200 hover:bg-red-50`;

export const input =
  'w-full h-10 px-3 rounded-xl border border-line bg-white text-[14px] text-slate-900 placeholder:text-slate-400 ' +
  'focus:outline-2 focus:outline-offset-[-1px] focus:outline-navy';

export const label = 'block text-[12px] font-medium text-slate-500 mb-1.5';

// Small pill used for filters and segmented controls
export function chip(active: boolean): string {
  return (
    'h-8 px-3 rounded-full text-[13px] font-medium border transition-colors ' +
    (active ? 'bg-navy border-navy text-white' : 'bg-white border-line text-slate-600 hover:bg-slate-50')
  );
}
