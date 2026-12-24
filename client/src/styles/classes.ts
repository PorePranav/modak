const buttonBase =
  'inline-flex items-center justify-center gap-2 rounded-2xl px-5 py-3 text-center font-bold transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:cursor-not-allowed disabled:opacity-60';

export const primaryButton = `${buttonBase} bg-primary text-on-primary hover:opacity-90`;

export const secondaryButton = `${buttonBase} border border-border bg-surface text-text hover:border-primary hover:text-primary`;

export const inputClass =
  'w-full rounded-2xl border border-border bg-elevated px-4 py-3 text-text outline-none transition-all placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/20 disabled:opacity-60';

export const labelClass = 'text-sm font-semibold text-text';

export const cardClass = 'rounded-3xl border border-border bg-surface';

export const pageTitleClass =
  'text-3xl font-extrabold tracking-tight text-text sm:text-4xl';
