# AI SupportPilot — Frontend

React + Vite frontend for the AI Ticket Management System.

## Deploy on Vercel

1. Import this repository in Vercel.
2. Keep the Root Directory as `.` (repo root).
3. Build settings (auto-detected):
   - **Framework Preset:** Vite
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` = `https://<your-deployed-java-api>/api`
5. Deploy!

## Local Development

```bash
cp .env.example .env
npm install
npm run dev
```

Frontend runs at `http://localhost:5000` and proxies `/api` to `BACKEND_URL` (`http://localhost:5050` by default).
