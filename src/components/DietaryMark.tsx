import { DietaryType } from '../types/restaurant';

interface DietaryMarkProps {
  dietary: DietaryType;
  showLabel?: boolean;
  tone?: 'light' | 'dark';
}

export function DietaryMark({
  dietary,
  showLabel = true,
  tone = 'light',
}: DietaryMarkProps) {
  const isVeg = dietary === 'veg';
  const borderClass = isVeg ? 'border-brand-success' : 'border-brand-danger';
  const dotClass = isVeg ? 'bg-brand-success' : 'bg-brand-danger';
  const textClass = tone === 'dark' ? 'text-brand-beige' : 'text-brand-charcoal/75';

  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0">
      <span
        aria-hidden="true"
        className={`inline-flex items-center justify-center w-3.5 h-3.5 border ${borderClass}`}
      >
        <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
      </span>
      {showLabel ? (
        <span className={`text-xs font-medium tracking-wide ${textClass}`}>
          {isVeg ? 'Veg' : 'Non-Veg'}
        </span>
      ) : (
        <span className="sr-only">{isVeg ? 'Vegetarian' : 'Non-Vegetarian'}</span>
      )}
    </span>
  );
}
