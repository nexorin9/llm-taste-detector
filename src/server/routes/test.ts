import { Router, Request, Response } from 'express';

export const testRouter = Router();

// POST /api/test - Run a test on a model
testRouter.post('/', (req: Request, res: Response) => {
  const { modelId, provider, prompt, category, difficulty } = req.body;

  // Validate request
  if (!modelId || !provider || !prompt) {
    return res.status(400).json({
      error: 'Missing required fields',
      required: ['modelId', 'provider', 'prompt'],
    });
  }

  // Mock response - to be implemented with actual LLM API calls in task-4 and task-5
  res.json({
    testId: 'test_' + Date.now(),
    modelId,
    provider,
    prompt,
    category: category || 'general',
    difficulty: difficulty || 'medium',
    status: 'started',
    createdAt: new Date().toISOString(),
    // Note: Actual response will be added when LLM API clients are implemented
    response: null,
  });
});

// GET /api/test/:testId - Get test result
testRouter.get('/:testId', (req: Request, res: Response) => {
  const { testId } = req.params;

  // Mock response - to be implemented with actual LLM API calls in next tasks
  res.json({
    testId,
    status: 'pending',
    // Note: Actual result will be added when LLM API clients are implemented
  });
});
