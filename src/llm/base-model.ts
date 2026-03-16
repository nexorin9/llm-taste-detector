// LLM Taste Detector - Base Model
// Abstract base class for LLM API clients

import type {
  BaseModelOptions,
  LLMResponse,
  LLMError,
  TokenUsage,
} from './types';

export type {
  BaseModelOptions,
  LLMResponse,
  LLMError,
  TokenUsage,
  OpenAIMessage,
  OpenAICompletionRequest,
  OpenAICompletionResponse,
  AnthropicMessage,
  AnthropicCompletionRequest,
  AnthropicCompletionResponse,
} from './types';

/**
 * Base interface for all LLM API clients
 */
export interface LLMClient {
  generateContent(prompt: string): Promise<LLMResponse>;
  countTokens(text: string): number;
}

/**
 * Abstract base class for LLM API clients
 */
export abstract class BaseModel implements LLMClient {
  protected apiKey: string;
  protected modelId: string;
  protected temperature: number = 0.7;
  protected maxTokens: number = 1000;
  protected maxRetries: number = 3;
  protected baseRetryDelay: number = 1000;

  constructor(options: BaseModelOptions) {
    this.apiKey = options.apiKey;
    this.modelId = options.modelId;
    this.temperature = options.temperature ?? 0.7;
    this.maxTokens = options.maxTokens ?? 1000;
    this.maxRetries = options.maxRetries ?? 3;
    this.baseRetryDelay = options.baseRetryDelay ?? 1000;
  }

  abstract generateContent(prompt: string): Promise<LLMResponse>;

  abstract countTokens(text: string): number;

  /**
   * Calculate token usage from response
   */
  protected calculateTokenUsage(
    promptTokens: number,
    completionTokens: number
  ): TokenUsage {
    return {
      prompt: promptTokens,
      completion: completionTokens,
      total: promptTokens + completionTokens,
    };
  }

  /**
   * Handle rate limit errors with exponential backoff
   */
  protected async retryWithBackoff<T>(
    fn: () => Promise<T>,
    attempt: number = 0
  ): Promise<T> {
    if (attempt >= this.maxRetries) {
      throw new Error(`Max retries (${this.maxRetries}) exceeded`);
    }

    try {
      return await fn();
    } catch (error) {
      const llmError = this.parseError(error);

      if (llmError.shouldRetry) {
        const delay = this.baseRetryDelay * Math.pow(2, attempt);
        // eslint-disable-next-line no-console
        console.log(
          `Rate limit hit, retrying in ${delay}ms (attempt ${attempt + 1})...`
        );

        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.retryWithBackoff(fn, attempt + 1);
      }

      throw error;
    }
  }

  /**
   * Parse error and determine if it should be retried
   */
  protected abstract parseError(error: unknown): LLMError;

  /**
   * Validate API key is present
   */
  protected validateApiKey(): void {
    if (!this.apiKey || this.apiKey === 'your_api_key_here') {
      throw new Error(
        `API key is not set for ${this.providerName} model ${this.modelId}`
      );
    }
  }

  protected providerName: string = 'unknown';
}
