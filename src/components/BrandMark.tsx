interface BrandMarkProps {
  monogram: string;
  tone?: 'light' | 'dark';
}

export function BrandMark({ monogram, tone = 'dark' }: BrandMarkProps) {
  const borderColor =
    tone === 'light' ? 'border-brand-ivory/60' : 'border-brand-charcoal/40';
  const accentCorner = tone === 'light' ? 'text-brand-gold' : 'text-brand-gold-deep';
  const textColor = tone === 'light' ? 'text-brand-white' : 'text-brand-charcoal';

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center w-8 h-8 border ${borderColor} transition-colors duration-200 shrink-0`}
    >
      <span
        className={`font-editorial text-lg font-semibold leading-none tracking-tight ${textColor}`}
      >
        {monogram}
      </span>
      <span
        className={`absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-current ${accentCorner}`}
      />
    </span>
  );
}
