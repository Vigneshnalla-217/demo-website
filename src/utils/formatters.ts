export function formatCurrency(amount: number, currencySymbol = '₹'): string {
  return `${currencySymbol}${amount.toLocaleString('en-IN')}`;
}

export function isPlaceholderValue(value: string): boolean {
  const trimmed = value.trim();
  const todoPrefix = `${'TODO'}_${'CLIENT'}`;
  return trimmed === '' || trimmed.toUpperCase().startsWith(todoPrefix);
}

export function buildWhatsAppUrl(rawPhoneNumber: string, message: string): string {
  if (isPlaceholderValue(rawPhoneNumber)) {
    return '#contact';
  }
  const digits = rawPhoneNumber.replace(/[^\d]/g, '');
  if (digits.length < 8) {
    return '#contact';
  }
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/[^\d]/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

export function scrollToSection(hrefOrId: string, updateHash = true): void {
  const normalized = hrefOrId.startsWith('#') ? hrefOrId : `#${hrefOrId}`;
  const id = normalized.slice(1);
  const element = document.getElementById(id);
  if (element) {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    element.scrollIntoView({
      behavior: prefersReducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
    if (updateHash && typeof window !== 'undefined' && window.history?.replaceState) {
      window.history.replaceState(null, '', normalized);
    }
  }
}
