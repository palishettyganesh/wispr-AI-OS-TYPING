# AI OS API scaffold

This is the Phase 1 FastAPI mock API described in [the product requirements](../docs/PRODUCT-REQUIREMENTS.md), based on `prd/AI OS — MASTER BACKEND PRD.pdf`.

## Run locally from the repository root (PowerShell)

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r backend\requirements.txt
python -m uvicorn app.main:app --app-dir backend --reload --port 8000
```

If the virtual environment is already active, skip the first two commands. The requirements file is inside `backend/`, so from the repository root use `backend\requirements.txt`. `--app-dir backend` tells Uvicorn where `app.main` lives. Alternatively, change into `backend`, install with `python -m pip install -r requirements.txt`, then run `python -m uvicorn app.main:app --reload --port 8000`.

If PowerShell blocks `Activate.ps1`, use the virtual environment interpreter directly: `.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt` followed by `.\.venv\Scripts\python.exe -m uvicorn app.main:app --app-dir backend --reload --port 8000`.

Open `/docs` for generated OpenAPI. Set `FRONTEND_ORIGINS` to the frontend origin. The scaffold uses in-memory demonstration records; restarts clear created demo records. By default `MOCK_MODE=true` and `MODEL_PROVIDER=mock`, so chat requires no external account or API key.

The optional Gemini adapter is server-side only. Copy `backend/.env.example` to `backend/.env`, then set `MOCK_MODE=false`, `MODEL_PROVIDER=gemini`, `GEMINI_API_KEY`, and a currently supported `GEMINI_MODEL`. Never put `GEMINI_API_KEY` in frontend variables or commit `backend/.env`. The frontend connects through `VITE_API_BASE_URL` (root `.env.example`); it never calls Gemini directly. Gemini availability and model names can change; choose a supported model in Google AI Studio. This prototype is for teaching and public demonstrations; do not use it to process real identity, financial, health, or government submissions.

## Deploy on Render with Docker

The repository includes `backend/Dockerfile`, `backend/.dockerignore`, and a root `render.yaml` Blueprint. In Render, create a new Blueprint from the repository and review the `ai-os-api` web service. Its Docker build context and Dockerfile point to `backend/`, it listens on Render's injected `PORT` (default `10000`), and `/health` is the deployment health check. The container installs only `backend/requirements.txt` and runs Uvicorn as an unprivileged user.

Render asks for `FRONTEND_ORIGINS` because it must exactly match the deployed Vercel HTTPS origin, such as `https://your-project.vercel.app`. If you do not know that origin when creating the Blueprint, enter a temporary value, deploy, then replace it with the real domain in the Render service's Environment settings and redeploy. Keep `MOCK_MODE=true` and `MODEL_PROVIDER=mock` for this public prototype. The in-memory example records reset when the service restarts or scales to another instance.

To build and run the backend container locally from the repository root:

```powershell
docker build -t ai-os-api ./backend
docker run --rm -p 8000:10000 -e PORT=10000 -e FRONTEND_ORIGINS=http://localhost:5173 ai-os-api
```

Open `http://localhost:8000/health` and `http://localhost:8000/docs`. For a normal local Python run, use the commands above instead of Docker. Do not mount or copy `.env` files into the image; provide secrets to the service through Render's runtime Environment settings.

## Deploy the frontend to Vercel

Import this repository into Vercel with the repository root as the Root Directory. `vercel.json` sets the `tanstack-start` framework preset, and `package.json` selects Node 24. Keep Vercel's automatic build and output settings; set `NITRO_PRESET=vercel` so Nitro emits Vercel Functions. Set `VITE_API_BASE_URL` to the Render origin (HTTPS URL only, with no `/api/v1` suffix) in the Vercel project settings, then redeploy. Vite embeds `VITE_*` values in browser code, so this URL must not contain credentials.

Do not place `GEMINI_API_KEY` in Vercel or in any `VITE_*` variable. This public API has no login, durable rate limiting, or cost-abuse protection; keep Gemini disabled on the public Render service until those controls are designed. CORS only controls browser-origin access and is not authentication.

## Included endpoints

- `GET /health`, `GET /api/v1/system/status`
- `GET /api/v1/services`, `GET /api/v1/services/{service_id}`
- `GET /api/v1/registry/services`, `/registry/agents`, `/registry/countries`, `/registry/languages`
- `POST /api/v1/runtime/plan` (universal context and capability-backed action planning; never executes)
- `POST /api/v1/chat` (mock intent detection, capability discovery, and modular agent planning)
- `POST /api/v1/complaints`, `GET /api/v1/complaints`, `GET /api/v1/complaints/{complaint_id}`
- `POST /api/v1/services/income-certificate/start`
- Mock endpoints for transcript voice, document/OCR examples, schemes, education, navigation, contacts, emergency confirmation, accessibility, IoT alerts, worker/admin views, and notifications. See [the master PRD prototype map](../docs/MASTER-BACKEND-PRD-PROTOTYPE.md).

Next modules follow the master PRD: auth/users, voice, documents/OCR, schemes, education, navigation, contacts, emergency, accessibility, IoT, notifications, worker/admin, and audit. Add database/models only through the Lovable-approved schema workflow; do not hand-edit managed migration folders.

The newer [API integration and backend PRD](../docs/AI_OS_API_Integration_and_Backend_PRD.docx) prioritizes one vertical path: backend health, a centralized frontend client, chat/model routing, then speech and additional domains. The chat route accepts the current prototype context and returns intent, agent, response, and an action plan. Plans do not execute app actions. Gemini uses Google's backend REST API with a key held in backend environment configuration; mock mode remains the default teaching path.

For the step-by-step external site/provider integration process and adapter contract, see [`app/integrations/README.md`](app/integrations/README.md). The app's Integration Playground is a teaching simulation; no real external provider is configured or required for that prototype flow.
