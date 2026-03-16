// LLM Taste Detector - LLM Types
// Shared types for LLM API clients

export type ModelProvider = 'openai' | 'anthropic';

export interface BaseModelOptions {
  apiKey: string;
  modelId: string;
  temperature?: number;
  maxTokens?: number;
  maxRetries?: number;
  baseRetryDelay?: number;
}

export interface TokenUsage {
  prompt: number;
  completion: number;
  total: number;
}

export interface LLMResponse {
  content: string;
  model: string;
  provider: ModelProvider;
  tokenUsage?: TokenUsage;
  rawResponse?: unknown;
}

export interface LLMError {
  type: 'rate_limit' | 'auth_error' | 'api_error' | 'unknown';
  message: string;
  code?: string;
  shouldRetry?: boolean;
  retryAfter?: number;
}

// OpenAI-specific types
export interface OpenAIMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAICompletionRequest {
  model: string;
  messages: OpenAIMessage[];
  temperature?: number;
  max_tokens?: number;
  stream?: boolean;
}

export interface OpenAICompletionResponse {
  id: string;
  object: string;
  created: number;
  model: string;
  choices: {
    index: number;
    message: OpenAIMessage;
    finish_reason: string;
  }[];
  usage: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

// Anthropic-specific types
export interface AnthropicMessage {
  role: 'user' | 'assistant';
  content: string | AnthropicTextBlock[];
}

export interface AnthropicTextBlock {
  type: 'text';
  text: string;
}

export interface AnthropicCompletionRequest {
  model: string;
  messages: AnthropicMessage[];
  system?: string | AnthropicTextBlock[];
  temperature?: number;
  max_tokens: number;
  stream?: boolean;
}

export interface AnthropicCompletionResponse {
  id: string;
  type: string;
  role: 'assistant';
  content: AnthropicTextBlock[];
  model: string;
  stop_reason: string;
  usage: {
    input_tokens: number;
    output_tokens: number;
  };
}

export interface ModelConfig {
  provider: ModelProvider;
  modelId: string;
  apiKey: string;
  temperature?: number;
  maxTokens?: number;
}
