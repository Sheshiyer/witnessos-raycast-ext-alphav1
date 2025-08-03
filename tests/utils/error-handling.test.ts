import { describe, it, expect } from '@jest/globals';

describe('Error Handling Utilities', () => {
  describe('API Error Classification', () => {
    it('should classify network errors', () => {
      const networkErrors = [
        new Error('Network request failed'),
        new Error('fetch failed'),
        new Error('Connection timeout'),
        new Error('ECONNREFUSED'),
      ];
      
      const isNetworkError = (error: Error) => {
        const networkKeywords = ['network', 'fetch', 'connection', 'timeout', 'ECONNREFUSED'];
        return networkKeywords.some(keyword => 
          error.message.toLowerCase().includes(keyword.toLowerCase())
        );
      };
      
      networkErrors.forEach(error => {
        expect(isNetworkError(error)).toBe(true);
      });
    });

    it('should classify validation errors', () => {
      const validationErrors = [
        new Error('Invalid date format'),
        new Error('Name is required'),
        new Error('Question too short'),
        new Error('Invalid engine type'),
      ];
      
      const isValidationError = (error: Error) => {
        const validationKeywords = ['invalid', 'required', 'format', 'too short', 'too long'];
        return validationKeywords.some(keyword => 
          error.message.toLowerCase().includes(keyword.toLowerCase())
        );
      };
      
      validationErrors.forEach(error => {
        expect(isValidationError(error)).toBe(true);
      });
    });

    it('should classify API errors by status code', () => {
      const errorClassification = {
        400: 'Bad Request',
        401: 'Unauthorized',
        403: 'Forbidden',
        404: 'Not Found',
        429: 'Rate Limited',
        500: 'Server Error',
        503: 'Service Unavailable',
      };
      
      const classifyHttpError = (statusCode: number) => {
        if (statusCode >= 400 && statusCode < 500) {
          return 'Client Error';
        } else if (statusCode >= 500) {
          return 'Server Error';
        }
        return 'Unknown';
      };
      
      expect(classifyHttpError(400)).toBe('Client Error');
      expect(classifyHttpError(401)).toBe('Client Error');
      expect(classifyHttpError(500)).toBe('Server Error');
      expect(classifyHttpError(503)).toBe('Server Error');
      expect(classifyHttpError(200)).toBe('Unknown');
    });
  });

  describe('Error Message Formatting', () => {
    it('should format user-friendly error messages', () => {
      const formatErrorMessage = (error: Error, context?: string) => {
        const baseMessage = error.message;
        
        // Network errors
        if (baseMessage.includes('fetch') || baseMessage.includes('network')) {
          return 'Unable to connect to WitnessOS. Please check your internet connection.';
        }
        
        // Validation errors
        if (baseMessage.includes('invalid') || baseMessage.includes('required')) {
          return `Input validation failed: ${baseMessage}`;
        }
        
        // API errors
        if (baseMessage.includes('401') || baseMessage.includes('unauthorized')) {
          return 'Authentication failed. Please check your API key.';
        }
        
        // Rate limiting
        if (baseMessage.includes('429') || baseMessage.toLowerCase().includes('rate')) {
          return 'Too many requests. Please wait a moment and try again.';
        }
        
        // Generic error with context
        return context ? `${context}: ${baseMessage}` : baseMessage;
      };
      
      expect(formatErrorMessage(new Error('fetch failed')))
        .toBe('Unable to connect to WitnessOS. Please check your internet connection.');
      
      expect(formatErrorMessage(new Error('Name is required')))
        .toBe('Input validation failed: Name is required');
      
      expect(formatErrorMessage(new Error('401 Unauthorized')))
        .toBe('Authentication failed. Please check your API key.');
      
      expect(formatErrorMessage(new Error('Rate limit exceeded')))
        .toBe('Too many requests. Please wait a moment and try again.');
      
      expect(formatErrorMessage(new Error('Unknown error'), 'Numerology calculation'))
        .toBe('Numerology calculation: Unknown error');
    });
  });

  describe('Retry Logic', () => {
    it('should determine if error is retryable', () => {
      const isRetryableError = (error: Error, statusCode?: number) => {
        // Network errors are retryable
        if (error.message.includes('network') || error.message.includes('timeout')) {
          return true;
        }
        
        // Server errors (5xx) are retryable
        if (statusCode && statusCode >= 500) {
          return true;
        }
        
        // Rate limiting is retryable
        if (statusCode === 429) {
          return true;
        }
        
        // Client errors (4xx except 429) are not retryable
        if (statusCode && statusCode >= 400 && statusCode < 500) {
          return false;
        }
        
        return false;
      };
      
      expect(isRetryableError(new Error('Network timeout'))).toBe(true);
      expect(isRetryableError(new Error('Server error'), 500)).toBe(true);
      expect(isRetryableError(new Error('Rate limited'), 429)).toBe(true);
      expect(isRetryableError(new Error('Bad request'), 400)).toBe(false);
      expect(isRetryableError(new Error('Unauthorized'), 401)).toBe(false);
    });

    it('should calculate retry delay with exponential backoff', () => {
      const calculateRetryDelay = (attempt: number, baseDelay = 1000, maxDelay = 30000) => {
        const delay = baseDelay * Math.pow(2, attempt - 1);
        return Math.min(delay, maxDelay);
      };
      
      expect(calculateRetryDelay(1)).toBe(1000);   // 1 second
      expect(calculateRetryDelay(2)).toBe(2000);   // 2 seconds
      expect(calculateRetryDelay(3)).toBe(4000);   // 4 seconds
      expect(calculateRetryDelay(4)).toBe(8000);   // 8 seconds
      expect(calculateRetryDelay(5)).toBe(16000);  // 16 seconds
      expect(calculateRetryDelay(6)).toBe(30000);  // Capped at 30 seconds
    });
  });

  // Removed fallback data tests - real API only

  describe('Error Logging and Reporting', () => {
    it('should sanitize sensitive data from error logs', () => {
      const sanitizeErrorForLogging = (error: Error, context: any) => {
        const sensitiveKeys = ['api_key', 'token', 'password', 'secret'];
        
        const sanitizedContext = { ...context };
        
        // Remove sensitive keys
        sensitiveKeys.forEach(key => {
          if (sanitizedContext[key]) {
            sanitizedContext[key] = '[REDACTED]';
          }
        });
        
        return {
          message: error.message,
          stack: error.stack?.split('\n').slice(0, 3).join('\n'), // Limit stack trace
          context: sanitizedContext,
          timestamp: new Date().toISOString(),
        };
      };
      
      const error = new Error('API call failed');
      const context = {
        api_key: 'secret-key-123',
        user_name: 'John Doe',
        endpoint: '/api/numerology',
      };
      
      const sanitized = sanitizeErrorForLogging(error, context);
      
      expect(sanitized.message).toBe('API call failed');
      expect(sanitized.context.api_key).toBe('[REDACTED]');
      expect(sanitized.context.user_name).toBe('John Doe');
      expect(sanitized.context.endpoint).toBe('/api/numerology');
      expect(typeof sanitized.timestamp).toBe('string');
    });
  });

  describe('Circuit Breaker Pattern', () => {
    it('should track failure rates for circuit breaker', () => {
      class CircuitBreaker {
        private failures = 0;
        private successes = 0;
        private lastFailureTime = 0;
        private readonly failureThreshold = 5;
        private readonly recoveryTimeout = 60000; // 1 minute
        
        recordSuccess() {
          this.successes++;
          this.failures = 0; // Reset failures on success
        }
        
        recordFailure() {
          this.failures++;
          this.lastFailureTime = Date.now();
        }
        
        shouldAllowRequest(): boolean {
          // If we haven't hit the failure threshold, allow request
          if (this.failures < this.failureThreshold) {
            return true;
          }
          
          // If enough time has passed, allow a test request
          const timeSinceLastFailure = Date.now() - this.lastFailureTime;
          return timeSinceLastFailure > this.recoveryTimeout;
        }
        
        getState(): 'CLOSED' | 'OPEN' | 'HALF_OPEN' {
          if (this.failures < this.failureThreshold) {
            return 'CLOSED';
          }
          
          const timeSinceLastFailure = Date.now() - this.lastFailureTime;
          if (timeSinceLastFailure > this.recoveryTimeout) {
            return 'HALF_OPEN';
          }
          
          return 'OPEN';
        }
      }
      
      const breaker = new CircuitBreaker();
      
      // Initially closed
      expect(breaker.getState()).toBe('CLOSED');
      expect(breaker.shouldAllowRequest()).toBe(true);
      
      // Record failures
      for (let i = 0; i < 5; i++) {
        breaker.recordFailure();
      }
      
      // Should be open after threshold
      expect(breaker.getState()).toBe('OPEN');
      expect(breaker.shouldAllowRequest()).toBe(false);
      
      // Success should reset
      breaker.recordSuccess();
      expect(breaker.getState()).toBe('CLOSED');
    });
  });
});