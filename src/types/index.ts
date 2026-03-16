// LLM Taste Detector - Type Definitions
// Shared TypeScript interfaces and types

// API Response Types
export interface ApiResponse<T = unknown> {
  data?: T;
  error?: string;
  message?: string;
  timestamp: string;
}

export interface HealthResponse {
  status: 'ok' | 'error';
  timestamp: string;
  service: string;
}

export interface ModelInfo {
  id: string;
  provider: 'openai' | 'anthropic';
  name: string;
  type: 'chat' | 'completion';
  description: string;
}

export interface ModelsResponse {
  models: ModelInfo[];
  provider?: string;
}

export interface TestRequest {
  modelId: string;
  provider: 'openai' | 'anthropic';
  prompt: string;
  category?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
}

export interface TestResponse {
  testId: string;
  modelId: string;
  provider: 'openai' | 'anthropic';
  prompt: string;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'started' | 'pending' | 'completed' | 'failed';
  createdAt: string;
  response?: string;
  tokenUsage?: {
    prompt: number;
    completion: number;
    total: number;
  };
  error?: string;
}

export interface TestResult {
  testId: string;
  status: 'pending' | 'completed' | 'failed';
  result?: TestResponse;
}

// Taste Profile Types
export interface CategoryTaste {
  category: string;
  scores: {
    quality: number;
    refusalRate: number;
    errorRate: number;
  };
  metrics: {
    totalTests: number;
    successfulTests: number;
    refusedTests: number;
    errorTests: number;
  };
}

export interface TasteProfile {
  modelId: string;
  provider: 'openai' | 'anthropic';
  profiles: CategoryTaste[];
  overallScores: {
    quality: number;
    refusalRate: number;
    errorRate: number;
  };
  generatedAt: string;
}

// LLM API Response Types
export interface LLMResponse {
  content: string;
  model: string;
  provider: 'openai' | 'anthropic';
  tokenUsage?: {
    prompt: number;
    completion: number;
    total: number;
  };
  rawResponse?: unknown;
}

export interface LLMError {
  type: 'rate_limit' | 'auth_error' | 'api_error' | 'unknown';
  message: string;
  code?: string;
  shouldRetry?: boolean;
  retryAfter?: number;
}
