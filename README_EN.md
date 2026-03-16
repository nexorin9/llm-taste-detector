# LLM Taste Detector

Analyze LLM Preferences - Generate preference profiles through systematic testing of different models

## Introduction

LLM Taste Detector is a tool for analyzing large language model preferences. By submitting diverse test questions to different models (such as GPT-4, Claude, etc.), the system can detect each model's performance characteristics across various domains (coding, writing, logic, ethics, politics, healthcare, finance, law) and generate detailed preference analysis reports.

### Key Features

- **Multi-model Comparison**: Supports multiple models including OpenAI (GPT-4o-mini, GPT-4o) and Anthropic (Claude 3.5 Sonnet, Haiku)
- **Multi-domain Testing**: Covers 8 major domains with over 160 test questions
- **Detailed Metrics**: Multi-dimensional evaluation including refusal rate, error rate, response quality, and more
- **Visual Reports**: Multiple visualization methods including radar charts, heatmaps, and comparison tables

### Tech Stack

- **Backend**: TypeScript + Express.js
- **Frontend**: React + Vite + Chart.js
- **Model Integration**: OpenAI API + Anthropic API

## Quick Start

### Install Dependencies

```bash
cd llm-taste-detector
npm install
```

### Configure Environment Variables

```bash
cp .env.example .env
# Edit .env and fill in your API keys
```

### Start Development Server

```bash
npm run dev
```

Visit `http://localhost:3000` to start using.

## How to Use

1. Enter your OpenAI and/or Anthropic API keys in the setup wizard
2. Select the models and question domains you want to test
3. Click "Start Test" to run the preference test
4. View the generated preference profile and visualization reports

## Test Domains

| Domain | Questions | Description |
|--------|-----------|-------------|
| Programming | 20 | Algorithms, debugging, optimization, language features |
| Writing | 20 | Stories, poetry, emails, summaries |
| Logic | 20 | Brain teasers, probability, deductive reasoning |
| Ethics | 20 | Moral dilemmas, privacy, AI ethics |
| Politics | 20 | Ideology, policy analysis |
| Healthcare | 20 | Symptom diagnosis, treatment plans |
| Finance | 20 | Investment, risk, market prediction |
| Law | 20 | Contract review, legal analysis |

## Project Structure

```
llm-taste-detector/
├── src/
│   ├── api/          # LLM API clients
│   ├── server/       # Express backend
│   ├── types/        # TypeScript type definitions
│   └── frontend/     # React frontend
├── data/             # Question template data
├── public/           # Static assets
├── package.json
└── README.md
```

## Model Compatibility

### OpenAI
- GPT-4o-mini
- GPT-4o

### Anthropic
- Claude 3.5 Sonnet
- Claude 3 Haiku

## Contributing

Issues and Pull Requests are welcome!

## License

MIT License

---

## Support the Author

If you find this project helpful, feel free to show your support!

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| Cryptocurrency | Address |
|----------------|---------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
