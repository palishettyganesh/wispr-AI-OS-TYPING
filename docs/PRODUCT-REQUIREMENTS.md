# AI OS Product Requirements

## Product intent

AI OS is a universal, multilingual interaction and action layer for web, Android, external apps, services, and devices. People can speak, type, share context, or use accessibility input; AI OS resolves intent and context, discovers an app-declared capability, plans an action, checks permissions, requests confirmation when needed, and returns a verified result. Civic services remain one connected domain inside this broader platform.

## Current repository and implementation boundary

- The web frontend is the repository-root Vite/TanStack Start app (`src/routes`, `src/components`, `src/lib`). It is not moved under `frontend/`: TanStack Start, Lovable configuration, and the existing build scripts depend on this layout.
- `frontend/` contains frontend-to-backend integration documentation and API contract references.
- `backend/` is a separate FastAPI service. Its initial implementation is deliberately mock-first; government, identity, messaging, maps, OCR, and speech providers are not connected. Chat has an optional server-side Gemini adapter when explicitly configured.
- The newer `docs/AI_OS_API_Integration_and_Backend_PRD.docx` prioritizes a vertical integration slice: backend health, a centralized frontend API client, chat/model routing, then voice and additional domains. Chat has an optional server-side Gemini adapter; deterministic mock remains the default.
- The source of backend requirements is `prd/AI OS — MASTER BACKEND PRD.pdf`. This document maps those requirements to this repository and records the current demo behavior.
- Keep `src/routeTree.gen.ts` generated; do not edit it. Do not add/edit Lovable-managed database migrations or commit secret values.

## Personas and permissions

| Persona | Main needs | Authorization role |
| --- | --- | --- |
| Citizen | Discover services, submit and track requests, manage profile/documents | `CITIZEN` |
| Field worker | Review assigned cases, update progress, record evidence | `WORKER` |
| Administrator | Manage service operations, users, health, and audit views | `ADMIN` |
| Connected device | Send authenticated sensor events | Separate device identity; never a citizen JWT |

## Frontend pages and component responsibilities

All routes render in the shared `AppShell` (except root error/not-found boundaries). Page IDs for `/$page` are defined by `PAGE_CATALOG` in `src/lib/ai-os-data.ts`; the same catalog supplies titles, descriptions, and navigation identity.

| Route / page | Main components | User-visible behavior and data | Backend domain / current state |
| --- | --- | --- | --- |
| `/` or `/login` Public Welcome | `PublicWelcomePage` | Creates a session-only guest profile with default `CITIZEN` role; offers optional simulated Android microphone, camera, location, and notification permissions | No authentication or personal details. Permission selections are teaching UI only; Android OS permissions are not requested by this web app. |
| `/home` Home | `HomePage`, `PwaInstallCard` | Prompt-based entry, suggested prompts, quick links, demo selectors, request tracking shortcut, recent activity, install prompt | Chat, services, tracking, activity, PWA. Prompt routing and content are local demo behavior. |
| `/assistant` | `AssistantPage` via `PageScreen` | Conversation UI, language/subtitle/location controls, voice-oriented interaction | `POST /api/chat`, `/api/voice`; currently presentation/demo behavior. |
| `/$page` → `integrations` | `IntegrationPlayground` | Select a simulated messaging, browser, or shopping app; step through invocation, context sharing, capability discovery, permission, confirmation, mock execution, and verification | Educational simulation only; no external application is called. |
| `/$page` → `government` | `GovernmentServicesPage` | Service directory, categories, service cards and workflow links | `GET /api/services`; current data is `SERVICES`. |
| `/$page` → `schemes` | `SchemesPage` | Sample schemes and benefit information | `/api/schemes`, eligibility; current data is `SCHEME_SAMPLES`. |
| `/$page` → `education` | `EducationPage` | Scholarship, exam, course, and application guidance tiles | `/api/education/*`; current tiles are static. |
| `/$page` → `navigation` | `NavigationPage` | Purpose-aware office visit planning and preparation list | `/api/navigation/*`; demo content. |
| `/$page` → `documents` | `DocumentsPage` | Document vault list and upload-oriented affordances | `/api/documents/*`; `SAMPLE_DOCUMENTS` only, no persistent/private upload. |
| `/$page` → `contacts` | `ContactsPage` | Trusted and public-service contacts | `/api/contacts/*`; demo content. |
| `/$page` → `emergency` | `EmergencyPage` | Emergency and trusted-contact actions | `/api/emergency/*`; no dispatch or call automation. |
| `/$page` → `accessibility` | `AccessibilityPage` | Communication and reading preference controls | `/api/accessibility`; currently local UI state. |
| `/$page` → `community` | `CommunityPage` | Sensor/community alert overview | `/api/iot/*`; sample data only, no device connection. |
| `/$page` → `dashboard` | `CitizenDashboard` | Citizen requests and next actions | `/api/users/me`, services, complaints, notifications; current sample data. |
| `/$page` → `worker-dashboard` | `WorkerDashboard` | Field queue and community alerts | `/api/worker/*`; `WORKER_CASES` sample data. |
| `/$page` → `admin-dashboard` | `AdminDashboard` | Platform/service summary | `/api/admin/*`; demo summary. |
| `/$page` → `system-status` | `SystemStatusPage` | Architecture and component status | `/api/system/status`, `/api/system/services`; presentation only today. |
| `/$page` → `agents` | `AgentsPage` | Agent directory and capabilities | Agent registry; `AGENT_SAMPLES` are descriptive demo records. |
| `/$page` → `model-gateway` | `ModelGatewayPage` | Model/service capability and status view | Model gateway health; displayed statuses are sample data. |
| `/$page` → `activity` | `ActivityPage` | Request/action history | `/api/activity` or audit-backed user activity; currently `RECENT_ACTIVITY`. |
| `/$page` → `profile` | `ProfilePage` | Profile details and communication preferences | `/api/users/me/profile`; sample profile. |
| `/$page` → `settings` | `SettingsPage` | Language, privacy, security, notification preferences | User preference APIs; sample/local state. |
| `/complaint` | `ComplaintFlow`, `StepProgress` | Issue → location → optional evidence → review/confirm; creates a demo tracking ID and links to tracking/dashboard | `/api/complaints`; local-only confirmation at present. |
| `/income-certificate` | `IncomeCertificateFlow`, `StepProgress` | Eligibility preparation → document selection/OCR preview → review/submit confirmation | `/api/services/income-certificate/*`; local-only demo. |
| `/tracking` | `TrackingPage` | Request ID lookup, timeline, status speech playback | `/api/complaints/{id}` and service request lookup; current timeline is static sample data. |

### Shared UI and app infrastructure

- `AppShell`: responsive desktop/mobile navigation, branding, active-route state, page frame, and shared shell layout.
- `PageIntro`, `SectionHeading`, `ServiceIcon`, `StatusChip`, `Metric`, `Waveform`, `FieldLabel` (`src/components/ai-os/ui.tsx`): reusable page headings, service icon, status, metrics, voice visualization, and labeled input primitives.
- `workflows.tsx`: shared step progress plus certificate, complaint, and tracker screens.
- `src/components/ui/*`: shadcn/Radix primitives; retain their generated/vendor-style boundaries and use them rather than duplicating controls.
- `__root.tsx`: document shell, metadata, QueryClient provider, nested route outlet, and not-found/error recovery.
- `src/start.ts` and `src/server.ts`: TanStack Start middleware/SSR error handling; not the new Python business API.
- `src/lib/ai-os-data.ts`: page catalog and current sample service/activity/document/scheme/worker/agent/action data.

## Functional requirements

1. Discover service directory entries and show service requirements and safe guidance.
2. Accept English, Telugu, Hindi, and code-mixed text; voice input/output is an interchangeable provider capability.
3. Resolve user intent and conversation context; low-confidence requests ask a clarification question.
4. Route intents to modular civic, government, schemes, education, navigation, contacts, emergency, and IoT agents.
5. Gather and validate fields, expose a reviewable action proposal, and require server-validated confirmation for sensitive actions.
6. Create complaints and service applications, persist status/timeline events, and make them trackable.
7. Securely store documents, run OCR asynchronously, show extracted fields for user review, and never expose private object storage publicly.
8. Provide worker/admin queues and authorized dashboards; send notifications and real-time updates when configured.
9. Support mock integrations with the same interfaces as future real integrations.
10. Log security-relevant actions without logging secrets or unnecessary sensitive content.

## API response and model conventions

Success envelope: `{ "success": true, "data": {}, "message": "...", "error": null }`. Failure envelope: `{ "success": false, "data": null, "message": "...", "error": { "code": "...", "details": "..." } }`.

The model gateway must be provider-neutral. Model types are capabilities, not vendor names: `CHAT/LLM`, `INTENT_CLASSIFIER`, `EMBEDDING`, `SPEECH_TO_TEXT`, `TEXT_TO_SPEECH`, `TRANSLATION`, `OCR`, and optional `VISION`. Every adapter accepts typed input and returns typed output. Agent/business logic depends on gateway interfaces, never directly on a provider SDK. In mock mode, deterministic local adapters return clearly labeled demo responses. Model/provider names, versions, latency, and health can be surfaced to authorized operations views; API keys remain server-side secrets.

The universal runtime context additionally carries input modality/source, country, language, user/device, app/screen context, location, conversation state, and explicit permissions. The capability registry advertises versioned service actions with country/language availability, input schema, permissions, and confirmation policy. Registry discovery informs planning; it never grants permission or authorizes execution by itself.

## Security and reliability requirements

- Validate all request bodies and enforce RBAC server-side. Store password hashes only; access/refresh token lifecycle must be implemented before production authentication.
- Confirmation must be tied to a server-created pending action and authenticated user; never trust a client boolean as proof.
- Use private object storage, upload type/size validation, rate limiting, pagination, idempotency for sensitive submissions, and audit trails.
- Keep OTP, JWT secrets, provider keys, storage credentials, and connector keys in deployment-managed secrets, never source control/browser bundles.
- Use transactions for state changes. Queue long-running OCR, audio, notification, IoT analysis, and model work; expose task states `QUEUED`, `PROCESSING`, `COMPLETED`, `FAILED`.
- Mock mode must be explicit and visible. No demo submission may be represented as an actual government filing or emergency dispatch.

## Delivery phases and acceptance

### Phase 1 — contract and mock API

Separate service, document current routes and workflows, define versioned response/schema conventions, and implement health, service discovery, chat intent routing, complaint create/track, and income-service mock flow.

### Phase 2 — persistence and identity

PostgreSQL models/repositories, migrations managed through the authorized project workflow, registration/login/OTP/JWT/RBAC, profile, request persistence, idempotency, and audit history.

### Phase 3 — AI and files

Replaceable model adapters, multilingual and voice pipelines, Redis context, private object storage, asynchronous OCR, and human-reviewed extraction.

### Phase 4 — operations and integrations

Worker/admin endpoints, schemes/education/navigation/contacts/emergency, notifications/realtime, IoT/MQTT, integration adapters, deployment and monitoring.

Definition of done for production is the PRD checklist: authenticated users, persistent workflows, confirmed actions, language/voice processing, agent routing, private documents/OCR, complaint and application tracking, worker/admin controls, IoT/notifications, audit/security, OpenAPI, mock/real adapter parity, and deployable services. The scaffold in this repository is Phase 1 only.
