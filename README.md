# News Analysis Multi-Agent System

An AI-powered multi-agent system that automates news research, sentiment analysis, social media content creation, poster generation, and content moderation.

Built with Next.js, TypeScript, Inngest AgentKit, OpenRouter, and MongoDB Atlas.

## Application Preview

![Application Dashboard](docs/screenshots/dashboard.webp)

## Features

- AI-powered news research using Serper.dev.
- Automated sentiment analysis.
- Twitter/X, LinkedIn, and YouTube content generation.
- AI-powered poster generation.
- Automated content moderation.
- Intelligent agent routing and background workflows.
- Workflow progress tracking.
- English and Somali content generation.

## AI Agents

| Agent              | Responsibility              |
|--------------------|-----------------------------|
| Supervisor         | Workflow orchestration      |
| News Scout         | News research               |
| Sentiment Analyzer | Sentiment analysis          |
| Content Creator    | Social media content        |
| Poster Generator   | Image generation            |
| Moderator          | Content review and approval |

## Architecture

```mermaid
flowchart TD
    A[Next.js Dashboard] --> B[Inngest Workflow]
    B --> C[Supervisor]
    C --> D[News Scout]
    C --> E[Sentiment Analyzer]
    C --> F[Content Creator]
    C --> G[Poster Generator]
    C --> H[Moderator]
    D --> I[Network State]
    E --> I
    F --> I
    G --> I
    H --> I
    I --> C
    I --> J[MongoDB Atlas]
    J --> A
```

## Technology Stack

| Layer            | Technologies                               |
|------------------|--------------------------------------------|
| Frontend         | Next.js, React, TypeScript                 |
| UI               | Tailwind CSS, shadcn/ui                    |
| State Management | TanStack Query                             |
| AI Models        | OpenRouter, GPT-5 Mini, Gemini Flash Image |
| Orchestration    | Inngest, AgentKit                          |
| Search           | Serper.dev                                 |
| Database         | MongoDB Atlas                              |
| Validation       | Zod                                        |

## Getting Started

### Installation

```bash
git clone git@github.com:MahdiDevSo/news-analysis-multi-agent.git
cd news-analysis-multi-agent
npm install
```

### Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_APP_URL=http://localhost:3000

INNGEST_DEV=1

OPENROUTER_API_KEY=
OPENROUTER_MODEL=openai/gpt-5-mini
OPENROUTER_IMAGE_MODEL=google/gemini-2.5-flash-image

SERPER_API_KEY=

MONGODB_URI=
MONGODB_DB=news-analysis-multi-agent
```

### Run Locally

Start Next.js:

```bash
npm run dev
```

Start Inngest in a separate terminal:

```bash
npx --ignore-scripts=false inngest-cli@latest dev -u http://localhost:3000/api/inngest
```

- Application: http://localhost:3000
- Inngest Dashboard: http://localhost:8288

## API Endpoints

| Method         | Endpoint              | Purpose              |
|----------------|-----------------------|----------------------|
| POST           | `/api/run-agents`     | Start workflow       |
| GET            | `/api/results/:runId` | Retrieve results     |
| GET, POST, PUT | `/api/inngest`        | Workflow integration |

## Engineering Concepts

- Multi-Agent Orchestration
- Event-Driven Architecture
- Durable Execution
- Tool and Function Calling
- Shared State Management
- Centralized Model Configuration
- Context Management
- Separation of Concerns

## Quality Checks

```bash
npx tsc --noEmit
npm run lint
npm run build
```

## Project Status

Core workflow and dashboard implemented. Production hardening and comprehensive automated testing remain planned.

## Author

**MahdiDevSo**

Full-Stack Developer | AI Engineering

[GitHub](https://github.com/MahdiDevSo)