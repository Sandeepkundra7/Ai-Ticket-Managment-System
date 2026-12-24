# AI SupportPilot

AI-powered IT Helpdesk & Ticket Management System.

- **Frontend:** React + Vite (repo root)
- **Java API:** Spring Boot 3 (`backend/java-api`)
- **Python AI:** FastAPI + scikit-learn (`backend/python-api`)
- **Database:** PostgreSQL (Neon or local)

## 1. Deploy Frontend (Vercel)

1. Import this repository in Vercel with Root Directory `.`.
2. Framework Preset: `Vite` · Build Command: `npm run build` · Output Directory: `dist`.
3. Set environment variable:
   - `VITE_API_URL=https://<your-java-api-domain>/api`

## 2. Deploy Python AI Service (Render / Railway)

- Root Directory: `backend/python-api` (uses `Dockerfile`).
- Health check path: `/health`.
- Optional env vars: `LOG_LEVEL=INFO`, `OPENAI_API_KEY`.

## 3. Deploy Java Spring Boot API (Render / Railway)

- Root Directory: `backend/java-api` (uses `Dockerfile`).
- Health check path: `/api/health`.
- Required env vars:
  - `PORT=5050`
  - `DB_HOST`, `DB_PORT=5432`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_SSL_MODE=require`
  - `JWT_SECRET` (strong random string)
  - `PYTHON_API_URL=https://<your-python-ai-domain>`
  - `ALLOWED_ORIGINS=https://<your-vercel-domain>`
- Optional env vars:
  - `DEMO_PASSWORD` (only seeds demo accounts when set)
  - `JIRA_ENABLED=true`, `JIRA_BASE_URL`, `JIRA_PROJECT_KEY`, `JIRA_EMAIL`, `JIRA_API_TOKEN`, `JIRA_ISSUE_TYPE=Task`
  - `MAIL_ENABLED=true`, `SMTP_HOST`, `SMTP_PORT=587`, `SMTP_USERNAME`, `SMTP_PASSWORD`, `SMTP_FROM`
