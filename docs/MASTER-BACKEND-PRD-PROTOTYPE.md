# Master Backend PRD — prototype implementation map

Source: `prd/AI OS — MASTER BACKEND PRD.pdf`. This repo is an educational prototype, so the PRD's endpoints are implemented as controlled mock flows where practical. They illustrate request and response shapes without requiring real accounts, agency connections, storage, models, or hardware.

## Implemented mock API areas

All endpoints below use the shared success response envelope and are documented by FastAPI at `/docs` when the backend is running.

| PRD area | Prototype implementation | What it demonstrates |
| --- | --- | --- |
| Services and applications | `/api/v1/services`, `/services/{id}`, `/services/{id}/start`, `/services/requests` | Discover services and create in-memory draft requests. |
| Assistant, intent, context, agents | `/api/v1/chat`, `/runtime/plan`, registry endpoints | Mock intent classification, capability-backed planning, required fields, permission and confirmation states. No action executes from a plan. |
| Voice | `POST /api/v1/voice` | Transcript-in / response-out mock pipeline. It does not accept or process audio bytes. |
| Documents and OCR | `/api/v1/documents`, `/documents/upload`, `/documents/{id}/ocr` | Metadata-only upload record and sample extracted fields. No file leaves the browser or is stored. |
| Schemes | `/api/v1/schemes`, `/schemes/eligibility`, `/schemes/search` | Sample listings and “more information required”; no official eligibility decision. |
| Education | `/api/v1/education/search`, `/courses`, `/scholarships`, `/exams`, `/query` | Sample catalog responses and search request contract. |
| Navigation | `/api/v1/navigation/offices`, `/search`, `/purpose`, `/route` | Fixed sample office and route data; no maps provider or geocoding. |
| Contacts and emergency | `/api/v1/contacts`, `/emergency/services`, `/emergency/trigger` | In-memory example contacts and a confirmation state. No calls, messages, or dispatch occur. |
| Accessibility | `/api/v1/accessibility` | Process-local preferences for input/output, subtitles, speech, font size, and language. |
| IoT | `/api/v1/iot/events`, `/devices`, `/readings`, `/alerts` | Mock readings, a simple water threshold alert, and sample notification/audit events. No MQTT or hardware connection. |
| Worker and admin | `/api/v1/worker/*`, `/api/v1/admin/*` | Example queues, metrics, actions, and audit history. No real role enforcement or user records. |
| Notifications and system status | `/api/v1/notifications`, `/system/status`, `/system/services`, `/health` | Sample notifications and explicit mock/unconfigured dependency states. |

The earlier master backend PRD is civic-focused; `docs/new features.pdf` and `docs/AI OS.pdf` extend the product toward universal app integration. The newer [API integration and backend PRD](AI_OS_API_Integration_and_Backend_PRD.docx) recommends a vertical integration path: health, centralized frontend client, chat/model gateway, then voice and additional service domains. The browser Integration Playground covers app-to-app concepts in the frontend, while this API exposes reusable service and domain mock contracts. `src/lib/ai-os-api.ts` centralizes chat calls; the Assistant page uses it and visibly falls back to local mock behavior when the API is offline. Gemini is an optional server-only adapter; deterministic mock remains the default.

## Deliberately not implemented as real services

- Registration, OTP, JWT, OAuth/OIDC, passkeys, or authentication gates. The agreed prototype entry is a public guest Citizen session.
- PostgreSQL, Redis, durable audit/event storage, transactions, or migrations.
- Actual audio capture/ASR/TTS, translation, OCR, or image analysis. An optional Gemini model call is implemented for chat/intent only when explicitly configured; it does not execute tools or external app actions.
- Binary document upload, private object storage, or real document processing.
- Government, bank, map, SMS, email, emergency, or other external provider APIs.
- MQTT/device credentials, push notifications, WebSockets/SSE, task queues, Docker, and cloud deployment.
- Production authorization, rate limiting, cryptographic confirmation, or audit controls.

These are appropriate next steps only if the prototype is later commissioned as a real service. Do not represent simulated API results as official submissions, emergency dispatch, sent messages, live sensor data, or verified provider outcomes.

## Run and explore

From the repository root, install with `python -m pip install -r backend\\requirements.txt`, then launch with `python -m uvicorn app.main:app --app-dir backend --reload --port 8000`. Open `http://localhost:8000/docs` to explore the mock endpoints. Data is in process memory and resets when the backend restarts.
