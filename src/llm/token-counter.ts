// LLM Taste Detector - Token Counter Utility
// Provides accurate token counting for different LLM providers

import type { ModelProvider, TokenUsage } from './types';

/**
 * Utility class for token counting across different providers
 */
export class TokenCounter {
  /**
   * Count tokens for a given text using provider-specific approximations
   */
  static countTokens(provider: ModelProvider, text: string): number {
    switch (provider) {
      case 'openai':
        return this.countOpenAITokens(text);
      case 'anthropic':
        return this.countAnthropicTokens(text);
      default:
        // Fallback to OpenAI approximation
        return this.countOpenAITokens(text);
    }
  }

  /**
   * Estimate OpenAI token count
   * Uses the approximation: ~4 characters per token or words * 1.3
   */
  static countOpenAITokens(text: string): number {
    // Method 1: Character-based approximation (4 chars per token)
    const charBased = Math.ceil(text.length / 4);

    // Method 2: Word-based approximation (1.3 tokens per word)
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0).length;
    const wordBased = Math.ceil(words * 1.3);

    // Return the higher estimate
    return Math.max(charBased, wordBased);
  }

  /**
   * Estimate Anthropic token count
   * Uses the approximation: ~4 characters per token or words * 1.25
   */
  static countAnthropicTokens(text: string): number {
    // Method 1: Character-based approximation (4 chars per token)
    const charBased = Math.ceil(text.length / 4);

    // Method 2: Word-based approximation (1.25 tokens per word)
    const words = text.trim().split(/\s+/).filter((w) => w.length > 0).length;
    const wordBased = Math.ceil(words * 1.25);

    // Return the higher estimate
    return Math.max(charBased, wordBased);
  }

  /**
   * Count tokens for a complete prompt with system and user messages
   */
  static countPromptTokens(
    provider: ModelProvider,
    systemPrompt?: string,
    userMessage?: string
  ): number {
    let total = 0;

    if (systemPrompt) {
      total += this.countTokens(provider, systemPrompt);
    }

    if (userMessage) {
      total += this.countTokens(provider, userMessage);
    }

    // Add overhead for message structure (approx 5-10 tokens per message)
    const messageCount = (systemPrompt ? 1 : 0) + (userMessage ? 1 : 0);
    total += messageCount * 8;

    return total;
  }

  /**
   * Estimate total cost based on token count
   * Uses approximate pricing (as of 2024)
   */
  static estimateCost(
    provider: ModelProvider,
    promptTokens: number,
    completionTokens: number
  ): number {
    // Prices per 1M tokens (approximate)
    const pricing: Record<ModelProvider, { input: number; output: number }> = {
      openai: {
        input: 0.15, // GPT-4o-mini input
        output: 0.6, // GPT-4o-mini output
      },
      anthropic: {
        input: 3.0, // Claude 3.5 Sonnet input
        output: 15.0, // Claude 3.5 Sonnet output
      },
    };

    const rates = pricing[provider];
    const cost =
      (promptTokens * rates.input + completionTokens * rates.output) / 1_000_000;

    return Number(cost.toFixed(4));
  }

  /**
   * Calculate total token usage from multiple responses
   */
  static calculateTotalUsage(responses: {
    tokenUsage?: TokenUsage;
  }[]): TokenUsage {
    return responses.reduce(
      (acc, response) => {
        const usage = response.tokenUsage;
        if (usage) {
          acc.prompt += usage.prompt;
          acc.completion += usage.completion;
          acc.total += usage.total;
        }
        return acc;
      },
      { prompt: 0, completion: 0, total: 0 }
    );
  }

  /**
   * Calculate average token usage from multiple responses
   */
  static calculateAverageUsage(responses: {
    tokenUsage?: TokenUsage;
  }[]): TokenUsage {
    const filtered = responses.filter(
      (r) => r.tokenUsage !== undefined
    ) as { tokenUsage: TokenUsage }[];

    if (filtered.length === 0) {
      return { prompt: 0, completion: 0, total: 0 };
    }

    const total = filtered.reduce(
      (acc, r) => ({
        prompt: acc.prompt + r.tokenUsage!.prompt,
        completion: acc.completion + r.tokenUsage!.completion,
        total: acc.total + r.tokenUsage!.total,
      }),
      { prompt: 0, completion: 0, total: 0 }
    );

    return {
      prompt: Math.round(total.prompt / filtered.length),
      completion: Math.round(total.completion / filtered.length),
      total: Math.round(total.total / filtered.length),
    };
  }
}

// Export singleton instance
export const tokenCounter = TokenCounter;
