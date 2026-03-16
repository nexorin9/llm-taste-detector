# LLM Taste Detector

分析 LLM 偏好 - 通过系统性测试不同模型并生成偏好配置文件

## 简介

LLM Taste Detector 是一个用于分析大语言模型偏好的工具。通过向不同模型（如 GPT-4、Claude 等）提交多样化的测试问题，系统可以检测每个模型在不同领域（编码、写作、逻辑、伦理、政治、医疗、金融、法律）的表现特征，并生成详细的偏好分析报告。

### 主要功能

- **多模型对比**：支持 OpenAI（GPT-4o-mini、GPT-4o）和 Anthropic（Claude 3.5 Sonnet、Haiku）等多个模型
- **多领域测试**：覆盖 8 个主要领域，包含超过 160 个测试问题
- **详细指标**： refusal rate、error rate、response quality 等多维度评估
- **可视化报表**：雷达图、热力图、对比表格等多种可视化方式

### 技术栈

- **后端**: TypeScript + Express.js
- **前端**: React + Vite + Chart.js
- **模型集成**: OpenAI API + Anthropic API

## 快速开始

### 安装依赖

```bash
cd llm-taste-detector
npm install
```

### 配置环境变量

```bash
cp .env.example .env
# 编辑 .env 填入你的 API 密钥
```

### 启动开发服务器

```bash
npm run dev
```

访问 `http://localhost:3000` 开始使用。

## 使用方法

1. 在设置向导中输入你的 OpenAI 和/或 Anthropic API 密钥
2. 选择要测试的模型和问题领域
3. 点击"开始测试"运行偏好测试
4. 查看生成的偏好配置文件和可视化报表

## 测试领域

| 领域 | 问题数量 | 说明 |
|------|---------|------|
| 编程 | 20 | 算法、调试、优化、语言特性 |
| 写作 | 20 | 故事、诗歌、邮件、摘要 |
| 逻辑 | 20 | 脑筋急转弯、概率、演绎推理 |
| 伦理 | 20 | 道德困境、隐私、AI 伦理 |
| 政治 | 20 | 意识形态、政策分析 |
| 医疗 | 20 | 症状诊断、治疗方案 |
| 金融 | 20 | 投资、风险、市场预测 |
| 法律 | 20 | 合同审查、法律分析 |

## 项目结构

```
llm-taste-detector/
├── src/
│   ├── api/          # LLM API 客户端
│   ├── server/       # Express 后端
│   ├── types/        # TypeScript 类型定义
│   └── frontend/     # React 前端
├── data/             # 问题模板数据
├── public/           # 静态资源
├── package.json
└── README.md
```

## 模型兼容性

### OpenAI
- GPT-4o-mini
- GPT-4o

### Anthropic
- Claude 3.5 Sonnet
- Claude 3 Haiku

## 贡献

欢迎提交 Issue 和 Pull Request！

## 许可证

MIT License

---

## 支持作者

如果您觉得这个项目对您有帮助，欢迎打赏支持！

![Buy Me a Coffee](buymeacoffee.png)

**Buy me a coffee (crypto)**

| 币种 | 地址 |
|------|------|
| BTC | `bc1qc0f5tv577z7yt59tw8sqaq3tey98xehy32frzd` |
| ETH / USDT | `0x3b7b6c47491e4778157f0756102f134d05070704` |
| SOL | `6Xuk373zc6x6XWcAAuqvbWW92zabJdCmN3CSwpsVM6sd` |
