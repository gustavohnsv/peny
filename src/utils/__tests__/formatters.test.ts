import { formatCurrencyInput, formatCurrency, formatTime } from '../formatters';

describe('formatters', () => {
  describe('formatCurrencyInput', () => {
    it('formats empty string as 0,00', () => {
      expect(formatCurrencyInput('')).toBe('0,00');
    });

    it('formats single digit correctly', () => {
      expect(formatCurrencyInput('5')).toBe('0,05');
    });

    it('formats multiple digits correctly', () => {
      expect(formatCurrencyInput('12345')).toBe('123,45');
    });

    it('handles locale correctly', () => {
      expect(formatCurrencyInput('12345', 'en-US')).toBe('123.45');
    });
  });

  describe('formatCurrency', () => {
    it('formats BRL currency correctly', () => {
      const result = formatCurrency(1234.56).replace(/\u00A0/g, ' ');
      expect(result).toMatch(/R\$\s?1\.234,56/);
    });

    it('formats USD currency correctly', () => {
      const result = formatCurrency(1234.56, 'USD', 'en-US').replace(/\u00A0/g, ' ');
      expect(result).toMatch(/\$1,234\.56/);
    });
  });

  describe('formatTime', () => {
    it('formats ISO date to time string', () => {
      const date = new Date(2023, 0, 1, 14, 30).toISOString();
      expect(formatTime(date)).toMatch(/14:30/);
    });
  });
});
