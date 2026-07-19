import { describe, it, expect } from 'vitest';
import {
  formatPaiseToRupees,
  formatRupeesToPaise,
  slugify,
  truncate,
  validateEmail,
  validatePhone,
  validatePincode,
  validateGstin,
  chunk,
  clamp,
  roundTo,
  getBilingualText,
  createBilingualText,
  formatFileSize,
  getFileExtension,
  isImageFile,
  deepClone,
  omit,
  pick,
} from './index';

describe('formatPaiseToRupees', () => {
  it('converts paise to formatted rupees', () => {
    expect(formatPaiseToRupees(10000)).toBe('₹100.00');
    expect(formatPaiseToRupees(50)).toBe('₹0.50');
    expect(formatPaiseToRupees(0)).toBe('₹0.00');
  });
});

describe('formatRupeesToPaise', () => {
  it('converts rupees to paise', () => {
    expect(formatRupeesToPaise(100)).toBe(10000);
    expect(formatRupeesToPaise(0.5)).toBe(50);
    expect(formatRupeesToPaise(99.99)).toBe(9999); // Math.round(9999)
  });
});

describe('slugify', () => {
  it('creates URL-friendly slugs', () => {
    expect(slugify('Hello World')).toBe('hello-world');
    expect(slugify('  spaces  ')).toBe('spaces');
    expect(slugify('Special!@# Characters')).toBe('special-characters');
    expect(slugify('already-kebab')).toBe('already-kebab');
  });
});

describe('truncate', () => {
  it('truncates long strings', () => {
    expect(truncate('Hello World', 8)).toBe('Hello...');
    expect(truncate('Short', 10)).toBe('Short');
    expect(truncate('Exact', 5)).toBe('Exact');
  });
});

describe('validateEmail', () => {
  it('accepts valid emails', () => {
    expect(validateEmail('user@example.com')).toBe(true);
    expect(validateEmail('test.tag@domain.co')).toBe(true);
  });

  it('rejects invalid emails', () => {
    expect(validateEmail('not-an-email')).toBe(false);
    expect(validateEmail('@domain.com')).toBe(false);
    expect(validateEmail('user@')).toBe(false);
  });
});

describe('validatePhone', () => {
  it('accepts valid Indian phone numbers', () => {
    expect(validatePhone('+919876543210')).toBe(true);
    expect(validatePhone('9876543210')).toBe(true);
  });

  it('rejects short numbers', () => {
    expect(validatePhone('123')).toBe(false);
  });
});

describe('validatePincode', () => {
  it('accepts valid 6-digit pincodes', () => {
    expect(validatePincode('600001')).toBe(true);
  });

  it('rejects invalid pincodes', () => {
    expect(validatePincode('12345')).toBe(false);
    expect(validatePincode('abcdef')).toBe(false);
  });
});

describe('validateGstin', () => {
  it('accepts valid GSTIN format', () => {
    expect(validateGstin('22AAAAA0000A1Z5')).toBe(true);
  });

  it('rejects invalid GSTIN', () => {
    expect(validateGstin('12345')).toBe(false);
    expect(validateGstin('22aaaaa0000a1z5')).toBe(false); // lowercase
  });
});

describe('chunk', () => {
  it('splits array into chunks', () => {
    expect(chunk([1, 2, 3, 4, 5], 2)).toEqual([[1, 2], [3, 4], [5]]);
    expect(chunk([1, 2, 3], 5)).toEqual([[1, 2, 3]]);
    expect(chunk([], 3)).toEqual([]);
  });
});

describe('clamp', () => {
  it('clamps values within range', () => {
    expect(clamp(5, 0, 10)).toBe(5);
    expect(clamp(-5, 0, 10)).toBe(0);
    expect(clamp(15, 0, 10)).toBe(10);
  });
});

describe('roundTo', () => {
  it('rounds to specified decimals', () => {
    expect(roundTo(3.14159, 2)).toBe(3.14);
    expect(roundTo(3.145, 2)).toBe(3.15);
    expect(roundTo(3.1, 0)).toBe(3);
  });
});

describe('getBilingualText', () => {
  it('returns English text for en locale', () => {
    expect(getBilingualText({ en: 'Hello', ta: 'வணக்கம்' }, 'en')).toBe('Hello');
  });

  it('returns Tamil text for ta locale', () => {
    expect(getBilingualText({ en: 'Hello', ta: 'வணக்கம்' }, 'ta')).toBe('வணக்கம்');
  });
});

describe('createBilingualText', () => {
  it('creates bilingual text with both languages', () => {
    expect(createBilingualText('Hello', 'வணக்கம்')).toEqual({
      en: 'Hello',
      ta: 'வணக்கம்',
    });
  });

  it('falls back to English when Tamil not provided', () => {
    expect(createBilingualText('Hello')).toEqual({
      en: 'Hello',
      ta: 'Hello',
    });
  });
});

describe('formatFileSize', () => {
  it('formats bytes correctly', () => {
    expect(formatFileSize(0)).toBe('0 Bytes');
    expect(formatFileSize(1024)).toBe('1 KB');
    expect(formatFileSize(1048576)).toBe('1 MB');
  });
});

describe('getFileExtension', () => {
  it('extracts file extensions', () => {
    expect(getFileExtension('photo.jpg')).toBe('jpg');
    expect(getFileExtension('doc.PDF')).toBe('PDF');
    expect(getFileExtension('noext')).toBe('');
  });
});

describe('isImageFile', () => {
  it('identifies image files', () => {
    expect(isImageFile('photo.jpg')).toBe(true);
    expect(isImageFile('icon.PNG')).toBe(true);
    expect(isImageFile('vector.svg')).toBe(true);
    expect(isImageFile('doc.pdf')).toBe(false);
    expect(isImageFile('data.csv')).toBe(false);
  });
});

describe('deepClone', () => {
  it('deep clones objects', () => {
    const original = { a: 1, b: { c: 2 }, d: [3, 4] };
    const cloned = deepClone(original);
    expect(cloned).toEqual(original);
    expect(cloned).not.toBe(original);
    expect(cloned.b).not.toBe(original.b);
    expect(cloned.d).not.toBe(original.d);
  });
});

describe('omit', () => {
  it('removes specified keys', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(omit(obj, ['b'])).toEqual({ a: 1, c: 3 });
  });
});

describe('pick', () => {
  it('picks specified keys', () => {
    const obj = { a: 1, b: 2, c: 3 };
    expect(pick(obj, ['a', 'c'])).toEqual({ a: 1, c: 3 });
  });
});
