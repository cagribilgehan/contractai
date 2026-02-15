# ⚖️ ContractAI

**AI-Powered FIDIC Contract Analysis Platform** — Multi-agent risk detection for construction contracts

An AI platform that analyzes 500+ page construction tender documents in seconds, detecting hidden risks, clause inconsistencies, regulatory gaps, and cost anomalies.

## 🚀 Quick Start

### Frontend (Dashboard)

```bash
cd frontend
npm install
npm run dev
# → http://localhost:3000
```

### Backend (AI Engine)

```bash
cd backend
pip install -e .
# or: pip install -e ".[dev]"

# Create your .env file
cp .env.example .env
# Fill in your GOOGLE_API_KEY with a Gemini API key

# Start the server
uvicorn app.main:app --reload --port 8000
# → http://localhost:8000/docs
```

## 🤖 AI Agents

| Agent | Task | Examples |
|-------|------|----------|
| ⚠️ **Risk Detector** | Penalty clauses, currency risks, ambiguous terms | Hidden USD-based price adjustment, uncapped delay damages |
| 🔍 **Consistency Checker** | BOQ-drawing discrepancies, quantity mismatches | 15% concrete volume shortfall |
| ⚖️ **Regulatory Auditor** | FIDIC compliance, Eurocode, CDM, ISO standards | C30→C40 seismic code non-compliance |
| 💰 **Cost Analyst** | Unit rates, market benchmarks, pricing anomalies | Rebar 20% below market rate |

## 📁 Project Structure

```
contech/
├── frontend/          # Next.js 14 Dashboard
│   └── src/
│       ├── app/
│       │   ├── page.tsx           # Landing page
│       │   └── dashboard/
│       │       ├── page.tsx       # Dashboard
│       │       ├── upload/        # Document upload
│       │       ├── analysis/      # Analysis reports
│       │       ├── projects/      # Project management
│       │       └── settings/      # Settings
│       └── lib/
│           └── api.ts             # API client
├── backend/           # FastAPI + LangGraph AI Engine
│   └── app/
│       ├── main.py            # API entry point
│       ├── agents/            # LangGraph AI agents
│       ├── core/              # PDF parser, vector store
│       ├── models/            # DB models & schemas
│       └── api/routes/        # REST API endpoints
└── docker-compose.yml # Run with single command
```

## 🛠️ Tech Stack

- **Frontend**: Next.js 14, React 18, TypeScript, Vanilla CSS
- **Backend**: FastAPI, Python 3.12
- **AI**: LangGraph, Google Gemini 2.0 Flash
- **Vector DB**: ChromaDB
- **Database**: SQLite (async)
- **Standards**: FIDIC Red Book, Yellow Book, Silver Book

## 📄 License

MIT
