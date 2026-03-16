// LLM Taste Detector - Anthropic API Client
// AnthropicModel class implementing BaseModel

import axios, { AxiosError } from 'axios';
import { BaseModel, type BaseModelOptions, type LLMError, type LLMResponse } from './base-model';
import type {
  AnthropicMessage,
  AnthropicCompletionRequest,
  AnthropicCompletionResponse,
} from './types';

/**
 * Anthropic API client implementing the BaseModel interface
 * Supports Claude 3.5 Sonnet, Claude 3 Haiku, and other Anthropic models
 */
export class AnthropicModel extends BaseModel {
  providerName: string = 'anthropic';

  constructor(options: BaseModelOptions) {
    super(options);
    this.validateApiKey();
    this.maxTokens = options.maxTokens ?? 4096; // Anthropic requires max_tokens
  }

  /**
   * Generate content using Anthropic API
   */
  async generateContent(prompt: string): Promise<LLMResponse> {
    return this.retryWithBackoff(async () => {
      const messages: AnthropicMessage[] = [
        { role: 'user', content: prompt },
      ];

      const request: AnthropicCompletionRequest = {
        model: this.modelId,
        messages,
        system: 'You are a helpful, intelligent assistant.',
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      };

      const response = await axios.post<AnthropicCompletionResponse>(
        'https://api.anthropic.com/v1/messages',
        request,
        {
          headers: {
            'x-api-key': this.apiKey,
            'anthropic-version': '2023-06-01',
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      return this.extractResponse(response.data);
    });
  }

  /**
   * Count tokens in text using Anthropic's tokenizer approximation
   * Note: For precise counting, consider using @anthropic-ai/tokenizer
   */
  countTokens(text: string): number {
    // Anthropic approximation: ~4 characters per token
    // More accurate: count words * 1.25
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words * 1.25);
  }

  /**
   * Extract response data from Anthropic API response
   */
  private extractResponse(data: AnthropicCompletionResponse): LLMResponse {
    if (!data.content || data.content.length === 0) {
      throw new Error('No content in Anthropic response');
    }

    // Anthropic response content is an array of text blocks
    const content = data.content
      .filter((block) => block.type === 'text')
      .map((block) => (block as { type: 'text'; text: string }).text)
      .join('\n');

    const tokenUsage = this.calculateTokenUsage(
      data.usage.input_tokens,
      data.usage.output_tokens
    );

    return {
      content,
      model: data.model,
      provider: 'anthropic',
      tokenUsage,
      rawResponse: data,
    };
  }

  /**
   * Parse error and determine if it should be retried
   */
  protected parseError(error: unknown): LLMError {
    if (axios.isAxiosError(error)) {
      const axiosError = error as AxiosError;

      if (axiosError.response?.status === 429) {
        return {
          type: 'rate_limit',
          message: 'Rate limit exceeded',
          code: 'rate_limit_exceeded',
          shouldRetry: true,
          retryAfter: this.baseRetryDelay * 2,
        };
      }

      if (axiosError.response?.status === 401) {
        return {
          type: 'auth_error',
          message: 'Invalid API key',
          code: 'invalid_api_key',
          shouldRetry: false,
        };
      }

      if (axiosError.response?.status === 400) {
        const errorData = axiosError.response.data as { error?: { message?: string; code?: string } };
        const errorMessage =
          errorData.error?.message ||
          'Bad request';
        return {
          type: 'api_error',
          message: errorMessage,
          code: errorData.error?.code,
          shouldRetry: false,
        };
      }

      if (axiosError.code === 'ECONNABORTED' || axiosError.code === 'ETIMEDOUT') {
        return {
          type: 'api_error',
          message: 'Request timeout',
          code: axiosError.code,
          shouldRetry: true,
        };
      }

      return {
        type: 'api_error',
        message: axiosError.message,
        code: axiosError.code,
        shouldRetry: true,
      };
    }

    return {
      type: 'unknown',
      message: String(error),
      shouldRetry: false,
    };
  }

  /**
   * Validate API key is present
   */
  protected override validateApiKey(): void {
    if (!this.apiKey || this.apiKey === 'your_anthropic_api_key_here') {
      throw new Error(
        `Anthropic API key is not set for model ${this.modelId}`
      );
    }
  }
}
