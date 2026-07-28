# Cloud-Ops Auto-Pilot

Cloud-Ops Auto-Pilot is a full-stack SaaS application designed to audit cloud infrastructure using an advanced Multi-Agent AI system. It automates the detection of idle resources, identifies security vulnerabilities, and aggregates findings into comprehensive, actionable reports.

## Architecture

```mermaid
graph TD
    Client[Web Browser / Dashboard] -->|HTTP POST| Frontend[Next.js Frontend]
    Frontend -->|REST API Request| Backend[FastAPI Backend]
    Backend -->|Auth & DB Queries| Supabase[(Supabase / PostgreSQL)]
    
    Backend -->|Orchestrate| CrewManager[CrewAI Manager]
    
    CrewManager -->|Read| MockData[(JSON Payloads)]
    CrewManager --> Agent1[Cost Auditor Agent]
    CrewManager --> Agent2[Security Guard Agent]
    CrewManager --> Agent3[Reporter Agent]
```

## Tech Stack
- **Frontend**: Next.js (TypeScript, Tailwind CSS, Lucide React)
- **Backend**: FastAPI (Python, Uvicorn, Pydantic)
- **AI Agents**: CrewAI (Langchain, OpenAI Models)
- **Database**: Supabase (PostgreSQL)

## How it Works

The core of the application relies on a **Multi-Agent AI System** built with CrewAI:
1. **Cost Auditor**: Scans the infrastructure inventory to find idle or unused resources.
2. **Security Guard**: Evaluates the infrastructure against strict security policies to identify vulnerabilities like open ports.
3. **Reporter**: Aggregates the findings from the Auditor and Guard to compile a strictly formatted, professional JSON audit report.

## Setup Instructions

### 1. Environment Setup
Rename the `.env.example` file to `.env` in the root of the project and populate it with your API keys:
```env
OPENAI_API_KEY=your_openai_api_key_here
```

### 2. Backend (FastAPI)
Navigate to the `backend` directory, install the Python dependencies, and run the server:
```bash
cd backend
python -m venv venv
source venv/bin/activate  # On Windows use: venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

### 3. Frontend (Next.js)
In a new terminal, navigate to the `frontend` directory, install the Node dependencies, and start the development server:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:3000` in your browser to view the interactive dashboard.
