/** Shared field styles for the visit workspace (match the Input component). */
export const fieldCls =
  'w-full px-4 py-3 rounded-xl border border-surface-300 bg-white text-surface-900 placeholder-surface-400 ' +
  'focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none ' +
  'disabled:bg-surface-50 disabled:text-surface-500 disabled:cursor-not-allowed';

export const smallFieldCls =
  'w-full px-3 py-2 rounded-lg border border-surface-300 bg-white text-sm text-surface-900 placeholder-surface-400 ' +
  'focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 focus-visible:outline-none';

export const labelCls = 'block text-sm font-medium text-surface-700 mb-1.5';

export const humanize = (v: string) => v.replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
