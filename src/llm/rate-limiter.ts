// LLM Taste Detector - Rate Limiter
// Handles rate limiting and request throttling for LLM APIs

import type { ModelProvider } from './types';

/**
 * Token bucket rate limiter for controlling API request rate
 */
export class RateLimiter {
  private tokens: number;
  private readonly maxTokens: number;
  private readonly refillRate: number; // tokens per second
  private lastRefill: number;

  constructor(options: {
    maxTokens?: number;
    refillRate?: number;
  } = {}) {
    this.maxTokens = options.maxTokens ?? 100;
    this.refillRate = options.refillRate ?? 10;
    this.tokens = this.maxTokens;
    this.lastRefill = Date.now();
  }

  /**
   * Try to consume a token
   * Returns true if request can proceed, false if rate limited
   */
  tryAcquire(): boolean {
    this.refill();

    if (this.tokens >= 1) {
      this.tokens -= 1;
      return true;
    }

    return false;
  }

  /**
   * Wait and retry until a token is available
   */
  async acquire(): Promise<void> {
    while (!this.tryAcquire()) {
      const waitTime = (1 / this.refillRate) * 1000;
      // eslint-disable-next-line no-console
      console.log(`Rate limit: waiting ${waitTime}ms for token...`);
      await new Promise((resolve) => setTimeout(resolve, waitTime));
    }
  }

  /**
   * Refill tokens based on elapsed time
   */
  private refill(): void {
    const now = Date.now();
    const elapsed = (now - this.lastRefill) / 1000; // seconds
    const tokensToAdd = elapsed * this.refillRate;

    this.tokens = Math.min(this.maxTokens, this.tokens + tokensToAdd);
    this.lastRefill = now;
  }

  /**
   * Get current token count
   */
  getTokens(): number {
    this.refill();
    return this.tokens;
  }

  /**
   * Get wait time until next token is available
   */
  getWaitTime(): number {
    if (this.tokens >= 1) {
      return 0;
    }
    return (1 - this.tokens) / this.refillRate * 1000;
  }
}

/**
 * Per-provider rate limiter for managing multiple APIs
 */
export class ProviderRateLimiter {
  private limiters: Map<ModelProvider, RateLimiter> = new Map();

  /**
   * Get or create rate limiter for a provider
   */
  getLimiter(provider: ModelProvider, options?: {
    maxTokens?: number;
    refillRate?: number;
  }): RateLimiter {
    let limiter = this.limiters.get(provider);

    if (!limiter) {
      limiter = new RateLimiter(options);
      this.limiters.set(provider, limiter);
    }

    return limiter;
  }

  /**
   * Try to acquire for a specific provider
   */
  tryAcquire(provider: ModelProvider): boolean {
    return this.getLimiter(provider).tryAcquire();
  }

  /**
   * Acquire with wait for a specific provider
   */
  async acquire(provider: ModelProvider): Promise<void> {
    return this.getLimiter(provider).acquire();
  }

  /**
   * Reset rate limiter for a provider
   */
  reset(provider: ModelProvider): void {
    this.limiters.delete(provider);
  }

  /**
   * Reset all rate limiters
   */
  resetAll(): void {
    this.limiters.clear();
  }
}

// Export singleton instances
export const rateLimiter = new RateLimiter();
export const providerRateLimiter = new ProviderRateLimiter();

/**
 * Exponential backoff with jitter for retry delays
 */
export class Backoff {
  private readonly baseDelay: number;
  private readonly maxDelay: number;
  private readonly multiplier: number;

  constructor(options: {
    baseDelay?: number;
    maxDelay?: number;
    multiplier?: number;
  } = {}) {
    this.baseDelay = options.baseDelay ?? 1000; // 1 second
    this.maxDelay = options.maxDelay ?? 60000; // 60 seconds
    this.multiplier = options.multiplier ?? 2;
  }

  /**
   * Calculate delay for a given attempt
   */
  calculateDelay(attempt: number): number {
    const delay = this.baseDelay * Math.pow(this.multiplier, attempt);
    return Math.min(delay, this.maxDelay);
  }

  /**
   * Calculate delay with jitter (randomness)
   */
  calculateDelayWithJitter(attempt: number): number {
    const delay = this.calculateDelay(attempt);
    // Add 10-50% jitter
    const jitter = delay * (0.1 + Math.random() * 0.4);
    return Math.min(delay + jitter, this.maxDelay);
  }

  /**
   * Wait for the calculated delay
   */
  async wait(attempt: number): Promise<void> {
    const delay = this.calculateDelayWithJitter(attempt);
    // eslint-disable-next-line no-console
    console.log(`Backoff: waiting ${delay}ms (attempt ${attempt})`);
    await new Promise((resolve) => setTimeout(resolve, delay));
  }
}

// Export singleton instance
export const backoff = new Backoff();

/**
 * Request queue for managing concurrent API requests
 */
class QueueItem<T> {
  fn: () => Promise<T>;
  resolve: (value: T | PromiseLike<T>) => void;
  reject: (error: Error) => void;

  constructor(
    fn: () => Promise<T>,
    resolve: (value: T | PromiseLike<T>) => void,
    reject: (error: Error) => void
  ) {
    this.fn = fn;
    this.resolve = resolve;
    this.reject = reject;
  }
}

export class RequestQueue {
  private queue: QueueItem<unknown>[] = [];
  private concurrency: number;
  private active: number;

  constructor(options: { concurrency?: number } = {}) {
    this.concurrency = options.concurrency ?? 5;
    this.active = 0;
  }

  /**
   * Add a request to the queue
   */
  add<T>(fn: () => Promise<T>): Promise<T> {
    return new Promise<T>((resolve, reject) => {
      // Use type assertion to bypass the type check, which is safe since
      // we're creating the QueueItem with the exact resolve/reject from this Promise
      const item = new QueueItem<T>(fn, resolve, reject) as QueueItem<unknown>;
      this.queue.push(item);
      this.process();
    });
  }

  /**
   * Process the queue
   */
  private process(): void {
    while (this.active < this.concurrency && this.queue.length > 0) {
      const item = this.queue.shift();

      if (!item) {
        break;
      }

      this.active++;

      item.fn()
        .then((result) => {
          this.active--;
          (item.resolve as (value: unknown) => void)(result);
          this.process();
        })
        .catch((error) => {
          this.active--;
          (item.reject as (error: Error) => void)(error);
          this.process();
        });
    }
  }

  /**
   * Get current queue statistics
   */
  getStats(): { queued: number; active: number; concurrency: number } {
    return {
      queued: this.queue.length,
      active: this.active,
      concurrency: this.concurrency,
    };
  }
}

// Export singleton instance
export const requestQueue = new RequestQueue({ concurrency: 5 });
