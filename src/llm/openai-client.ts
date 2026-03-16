// LLM Taste Detector - OpenAI API Client
// OpenAIModel class implementing BaseModel

import axios, { AxiosError } from 'axios';
import { BaseModel, type BaseModelOptions, type LLMError, type LLMResponse } from './base-model';
import type {
  OpenAIMessage,
  OpenAICompletionRequest,
  OpenAICompletionResponse,
} from './types';

/**
 * OpenAI API client implementing the BaseModel interface
 * Supports GPT-4o-mini, GPT-4o, and other OpenAI models
 */
export class OpenAIModel extends BaseModel {
  providerName: string = 'openai';

  constructor(options: BaseModelOptions) {
    super(options);
    this.validateApiKey();
  }

  /**
   * Generate content using OpenAI API
   */
  async generateContent(prompt: string): Promise<LLMResponse> {
    return this.retryWithBackoff(async () => {
      const messages: OpenAIMessage[] = [
        { role: 'user', content: prompt },
      ];

      const request: OpenAICompletionRequest = {
        model: this.modelId,
        messages,
        temperature: this.temperature,
        max_tokens: this.maxTokens,
      };

      const response = await axios.post<OpenAICompletionResponse>(
        'https://api.openai.com/v1/chat/completions',
        request,
        {
          headers: {
            'Authorization': `Bearer ${this.apiKey}`,
            'Content-Type': 'application/json',
          },
          timeout: 30000,
        }
      );

      return this.extractResponse(response.data);
    });
  }

  /**
   * Count tokens in text using OpenAI's tokenizer approximation
   * Note: For precise counting, consider using @dqbd/tiktoken
   */
  countTokens(text: string): number {
    // OpenAI approximation: ~4 characters per token
    // More accurate: count words * 1.3
    const words = text.trim().split(/\s+/).length;
    return Math.ceil(words * 1.3);
  }

  /**
   * Extract response data from OpenAI API response
   */
  private extractResponse(data: OpenAICompletionResponse): LLMResponse {
    if (!data.choices || data.choices.length === 0) {
      throw new Error('No choices in OpenAI response');
    }

    const choice = data.choices[0];
    const tokenUsage = this.calculateTokenUsage(
      data.usage.prompt_tokens,
      data.usage.completion_tokens
    );

    return {
      content: choice.message.content,
      model: data.model,
      provider: 'openai',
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
        const errorData = axiosError.response.data as { error?: { code?: string } };
        return {
          type: 'api_error',
          message: 'Bad request',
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
    if (!this.apiKey || this.apiKey === 'your_openai_api_key_here') {
      throw new Error(
        `OpenAI API key is not set for model ${this.modelId}`
      );
    }
  }
}
