import { describe, it, expect } from '@jest/globals';

describe('Data Validation Utilities', () => {
  describe('Date Validation', () => {
    it('should validate date format YYYY-MM-DD', () => {
      const validDates = ['1990-01-01', '2024-12-31', '2000-02-29'];
      const invalidDates = ['90-1-1', '2024/12/31', '24-13-01', 'invalid-date', ''];
      
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      
      validDates.forEach(date => {
        expect(dateRegex.test(date)).toBe(true);
      });
      
      invalidDates.forEach(date => {
        expect(dateRegex.test(date)).toBe(false);
      });
    });

    it('should validate date is not in future for birth dates', () => {
      const today = new Date();
      const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
      const tomorrow = new Date(today.getTime() + 24 * 60 * 60 * 1000);
      
      const formatDate = (date: Date) => date.toISOString().split('T')[0];
      
      expect(new Date(formatDate(yesterday)) <= today).toBe(true);
      expect(new Date(formatDate(tomorrow)) <= today).toBe(false);
    });
  });

  describe('Name Validation', () => {
    it('should validate full name format', () => {
      const validNames = ['John Doe', 'Mary Jane Smith', '李小明', 'José María'];
      const invalidNames = ['', '   ', 'J', '123', 'John123'];
      
      const nameRegex = /^[\p{L}\s'-]{2,}$/u;
      
      validNames.forEach(name => {
        expect(nameRegex.test(name.trim())).toBe(true);
      });
      
      invalidNames.forEach(name => {
        expect(nameRegex.test(name.trim())).toBe(false);
      });
    });

    it('should normalize name spacing', () => {
      const testCases = [
        { input: '  John   Doe  ', expected: 'John Doe' },
        { input: 'mary jane smith', expected: 'mary jane smith' },
        { input: 'JANE DOE', expected: 'JANE DOE' },
      ];
      
      testCases.forEach(({ input, expected }) => {
        const normalized = input.trim().replace(/\s+/g, ' ');
        expect(normalized).toBe(expected);
      });
    });
  });

  describe('Question Validation', () => {
    it('should validate tarot question length and content', () => {
      const validQuestions = [
        'What should I focus on today?',
        'How can I improve my relationships?',
        'What guidance do you have for my career?',
      ];
      
      const invalidQuestions = [
        '', // empty
        '   ', // whitespace only
        'Hi', // too short
        'a'.repeat(501), // too long
      ];
      
      const isValidQuestion = (question: string) => {
        const trimmed = question.trim();
        return trimmed.length >= 3 && trimmed.length <= 500;
      };
      
      validQuestions.forEach(question => {
        expect(isValidQuestion(question)).toBe(true);
      });
      
      invalidQuestions.forEach(question => {
        expect(isValidQuestion(question)).toBe(false);
      });
    });
  });

  describe('Numeric Validation', () => {
    it('should validate biorhythm days ahead parameter', () => {
      const validDays = [1, 7, 14, 30, 365];
      const invalidDays = [-1, 0, 366, 1000, 1.5, NaN, Infinity];
      
      const isValidDaysAhead = (days: number) => {
        return Number.isInteger(days) && days >= 1 && days <= 365;
      };
      
      validDays.forEach(days => {
        expect(isValidDaysAhead(days)).toBe(true);
      });
      
      invalidDays.forEach(days => {
        expect(isValidDaysAhead(days)).toBe(false);
      });
    });
  });

  describe('Engine Type Validation', () => {
    it('should validate consciousness engine types', () => {
      const validEngines = [
        'numerology',
        'tarot',
        'biorhythm',
        'iching',
        'human_design',
        'ai_consciousness',
      ];
      
      const invalidEngines = [
        '',
        'invalid_engine',
        'NUMEROLOGY',
        'tarot_reading',
        123,
        null,
        undefined,
      ];
      
      const isValidEngine = (engine: any) => {
        return typeof engine === 'string' && validEngines.includes(engine);
      };
      
      validEngines.forEach(engine => {
        expect(isValidEngine(engine)).toBe(true);
      });
      
      invalidEngines.forEach(engine => {
        expect(isValidEngine(engine)).toBe(false);
      });
    });
  });

  describe('API Response Validation', () => {
    it('should validate success response structure', () => {
      const validResponse = {
        success: true,
        data: { life_path: 7 },
        timestamp: new Date().toISOString(),
        cached: false,
      };
      
      expect(typeof validResponse.success).toBe('boolean');
      expect(validResponse.success).toBe(true);
      expect(validResponse.data).toBeDefined();
      expect(typeof validResponse.timestamp).toBe('string');
      expect(typeof validResponse.cached).toBe('boolean');
    });

    it('should validate error response structure', () => {
      const errorResponse = {
        success: false,
        error: 'Validation failed',
        timestamp: new Date().toISOString(),
      };
      
      expect(typeof errorResponse.success).toBe('boolean');
      expect(errorResponse.success).toBe(false);
      expect(typeof errorResponse.error).toBe('string');
      expect(errorResponse.error.length).toBeGreaterThan(0);
      expect(typeof errorResponse.timestamp).toBe('string');
    });
  });

  describe('Cache Key Generation', () => {
    it('should generate consistent cache keys', () => {
      const generateCacheKey = (engine: string, input: any) => {
        return `${engine}:${JSON.stringify(input)}`;
      };
      
      const input1 = { name: 'John', date: '1990-01-01' };
      const input2 = { name: 'John', date: '1990-01-01' };
      const input3 = { name: 'Jane', date: '1990-01-01' };
      
      const key1 = generateCacheKey('numerology', input1);
      const key2 = generateCacheKey('numerology', input2);
      const key3 = generateCacheKey('numerology', input3);
      
      expect(key1).toBe(key2); // Same input should generate same key
      expect(key1).not.toBe(key3); // Different input should generate different key
      expect(key1).toContain('numerology:');
    });
  });
});