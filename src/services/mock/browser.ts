import { setupWorker } from 'msw/browser';
import { http } from 'msw';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

// Only handle API routes - let Vite handle everything else naturally
// No catch-all passthrough needed - MSW only intercepts matching routes