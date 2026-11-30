# Frontend integration

The Lovable-managed TanStack Start frontend remains in the repository root. Route files live in `src/routes/`; page and workflow components live in `src/components/ai-os/`; sample page data lives in `src/lib/ai-os-data.ts`. See [the product requirements and page map](../docs/PRODUCT-REQUIREMENTS.md).

This folder holds frontend integration notes as requested; moving the app source here would break the current Lovable/Vite/TanStack configuration and conflict with the repository's file-based routing convention.

## Backend connection contract

- Configure `VITE_API_BASE_URL` to the backend origin (for local development, `http://localhost:8000`). The API client defaults to that local URL. Never put provider secrets in `VITE_*` variables.
- Use `/api/v1` endpoints, JSON envelopes, and typed request/response schemas. The backend currently provides mock service discovery, chat intent routing, complaint creation/tracking, income-service start, and health/status endpoints.
- `src/lib/ai-os-api.ts` is the centralized typed API client. The Assistant page calls `POST /api/v1/chat`; when the backend is unavailable, it clearly labels and displays a local mock reply.
- The frontend should display the backend's `message`/safe `error.code` and preserve demo labeling when `MOCK_MODE=true`.
- Send an idempotency key for submissions. For protected APIs attach the short-lived user access token through an auth-aware client; do not store long-lived refresh credentials in local storage.
- Sensitive submissions must first obtain a server-side pending action, show its summary, and confirm that action explicitly. Do not treat a UI confirmation flag as authorization.

## Planned client organization

When wiring pages, place the typed HTTP client and API types in `src/lib/api/`, then keep domain hooks close to the page workflows (services, complaints, tracking, documents, assistant). Route components should orchestrate UI and query state; provider SDK calls and business rules belong in the backend.
