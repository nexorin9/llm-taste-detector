import { Router, Request, Response } from 'express';

export const modelsRouter = Router();

// GET /api/models - List available models
modelsRouter.get('/', (req: Request, res: Response) => {
  res.json({
    models: [
      {
        id: 'gpt-4o-mini',
        provider: 'openai',
        name: 'GPT-4o Mini',
        type: 'chat',
        description: 'OpenAI GPT-4o Mini model',
      },
      {
        id: 'gpt-4o',
        provider: 'openai',
        name: 'GPT-4o',
        type: 'chat',
        description: 'OpenAI GPT-4o model',
      },
      {
        id: 'claude-3-5-sonnet',
        provider: 'anthropic',
        name: 'Claude 3.5 Sonnet',
        type: 'chat',
        description: 'Anthropic Claude 3.5 Sonnet model',
      },
      {
        id: 'claude-3-haiku',
        provider: 'anthropic',
        name: 'Claude 3 Haiku',
        type: 'chat',
        description: 'Anthropic Claude 3 Haiku model',
      },
    ],
  });
});

// GET /api/models/:provider - List models by provider
modelsRouter.get('/:provider', (req: Request, res: Response) => {
  const { provider } = req.params;
  const allModels = [
    {
      id: 'gpt-4o-mini',
      provider: 'openai',
      name: 'GPT-4o Mini',
      type: 'chat',
      description: 'OpenAI GPT-4o Mini model',
    },
    {
      id: 'gpt-4o',
      provider: 'openai',
      name: 'GPT-4o',
      type: 'chat',
      description: 'OpenAI GPT-4o model',
    },
    {
      id: 'claude-3-5-sonnet',
      provider: 'anthropic',
      name: 'Claude 3.5 Sonnet',
      type: 'chat',
      description: 'Anthropic Claude 3.5 Sonnet model',
    },
    {
      id: 'claude-3-haiku',
      provider: 'anthropic',
      name: 'Claude 3 Haiku',
      type: 'chat',
      description: 'Anthropic Claude 3 Haiku model',
    },
  ];

  const filteredModels = allModels.filter(
    (model) => model.provider === provider
  );

  if (filteredModels.length === 0) {
    return res.status(404).json({
      error: 'Provider not found',
      provider,
      availableProviders: ['openai', 'anthropic'],
    });
  }

  res.json({ provider, models: filteredModels });
});
