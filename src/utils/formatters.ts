/**
 * Formats a raw number of cents into a localized currency string.
 */
export const formatCurrencyInput = (digits: string, locale = 'pt-BR') => {
  if (digits === '') return '0,00';
  
  const padded = digits.padStart(3, '0');
  
  const cents = padded.slice(-2);
  const reals = padded.slice(0, -2);
  
  const realsFormatted = parseInt(reals, 10).toLocaleString(locale);
  
  // Note: This logic assumes 2 decimal places and a comma/period separator.
  // For some locales this might need adjustment, but for most it works well.
  const separator = locale === 'en-US' ? '.' : ',';
  return `${realsFormatted}${separator}${cents}`;
};

/**
 * Formats a float value to a localized currency string.
 */
export const formatCurrency = (value: number, currency = 'BRL', locale = 'pt-BR') => {
  return value.toLocaleString(locale, {
    style: 'currency',
    currency: currency,
  });
};

/**
 * Formats an ISO Date string into a nice readable hour string (e.g., "14:30")
 */
export const formatTime = (isoDate: string, locale = 'pt-BR') => {
  const date = new Date(isoDate);
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
  });
};
