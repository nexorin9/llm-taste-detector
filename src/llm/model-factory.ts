// LLM Taste Detector - Model Factory
// Factory pattern for creating LLM API clients

import { OpenAIModel } from './openai-client';
import { AnthropicModel } from './anthropic-client';
import type { ModelProvider, ModelConfig } from './types';

/**
 * Factory class for creating LLM API clients
 * Supports OpenAI and Anthropic models
 */
export class ModelFactory {
  private providers: Map<ModelProvider, boolean> = new Map();

  constructor() {
    // Initialize available providers
    this.providers.set('openai', true);
    this.providers.set('anthropic', true);
  }

  /**
   * Check if a provider is available
   */
  isProviderAvailable(provider: ModelProvider): boolean {
    return this.providers.get(provider) ?? false;
  }

  /**
   * Detect provider from model ID
   * Examples:
   * - gpt-4o-mini -> openai
   * - gpt-4o -> openai
   * - claude-3-5-sonnet -> anthropic
   * - claude-3-haiku -> anthropic
   */
  detectProvider(modelId: string): ModelProvider | null {
    const lowerId = modelId.toLowerCase();

    if (lowerId.startsWith('gpt-')) {
      return 'openai';
    }

    if (lowerId.startsWith('claude-')) {
      return 'anthropic';
    }

    return null;
  }

  /**
   * Create an LLM client based on provider and model ID
   */
  createClient(config: ModelConfig): OpenAIModel | AnthropicModel {
    const provider = config.provider;

    switch (provider) {
      case 'openai':
        return new OpenAIModel({
          apiKey: config.apiKey,
          modelId: config.modelId,
          temperature: config.temperature,
          maxTokens: config.maxTokens,
        });

      case 'anthropic':
        return new AnthropicModel({
          apiKey: config.apiKey,
          modelId: config.modelId,
          temperature: config.temperature,
          maxTokens: config.maxTokens,
        });

      default:
        throw new Error(`Unsupported provider: ${provider}`);
    }
  }

  /**
   * Create an LLM client by auto-detecting provider from model ID
   */
  createClientByModelId(
    modelId: string,
    apiKey: string,
    temperature?: number,
    maxTokens?: number
  ): OpenAIModel | AnthropicModel {
    const provider = this.detectProvider(modelId);

    if (!provider) {
      throw new Error(
        `Could not detect provider for model ID: ${modelId}. Please specify provider explicitly.`
      );
    }

    return this.createClient({
      provider,
      modelId,
      apiKey,
      temperature,
      maxTokens,
    });
  }

  /**
   * Get list of supported models for each provider
   */
  getSupportedModels(): Record<ModelProvider, string[]> {
    return {
      openai: [
        'gpt-4o-mini',
        'gpt-4o',
        'gpt-4-turbo',
        'gpt-3.5-turbo',
      ],
      anthropic: [
        'claude-3-5-sonnet',
        'claude-3-haiku',
        'claude-3-opus',
        'claude-2.1',
      ],
    };
  }

  /**
   * Validate that the model ID exists for the given provider
   */
  validateModel(provider: ModelProvider, modelId: string): boolean {
    const supportedModels = this.getSupportedModels()[provider];
    return supportedModels.some((model) => modelId.startsWith(model));
  }
}

// Export singleton instance
export const modelFactory = new ModelFactory();
