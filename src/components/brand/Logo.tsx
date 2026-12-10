import { cn } from '../../utils/cn';

interface LogoProps {
  className?: string;
  /** Use on dark backgrounds (footer): white wordmark, light violet "AI" */
  inverted?: boolean;
}

/** MOGvisitAI wordmark: "MOGvisit" in brand blue, "AI" in brand violet. */
export function Logo({ className, inverted }: LogoProps) {
  return (
    <span
      className={cn(
        'font-display font-extrabold tracking-tight',
        inverted ? 'text-white' : 'text-brand-blue',
        className,
      )}
    >
      MOGvisit<span className={inverted ? 'text-violet-300' : 'text-brand-violet'}>AI</span>
    </span>
  );
}
