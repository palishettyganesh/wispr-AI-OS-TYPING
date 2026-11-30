# AI OS architecture upgrade from the universal platform PRD

Source: `docs/AI OS.pdf` (Dynamic Universal Intelligence & Multi-Application Platform). The earlier civic/backend PRD remains applicable to the first product domain; this document extends it into a country- and application-neutral runtime.

## What changed in this implementation

The backend now has data-driven service/action/agent definitions in `backend/app/core/registry.py`. Registry records have stable IDs, country and language availability, lifecycle status, and semantic versions. The same registry drives capability discovery and chat planning, replacing hard-coded intent-to-agent decisions in the request handler.

`backend/app/core/runtime.py` adds a universal context object for input modality, application/screen context, device, country, language, location, conversation fields, and explicitly granted permissions. Its planner produces a typed lifecycle state: `NEEDS_CLARIFICATION`, `NEEDS_INPUT`, `PERMISSION_REQUIRED`, `CONFIRMATION_REQUIRED`, or `READY`. Planning never executes an action.

The model gateway stays provider-neutral and exposes model capability types. The mock implementation remains the configured provider; no vendor-specific SDK or API credential has been introduced. `docs/PRODUCT-REQUIREMENTS.md` documents the model capability interface.

## Runtime lifecycle

1. Normalize an input into `UniversalContext` (`text`, `voice`, `camera`, `document`, app, or device source).
2. Detect language and intent using a replaceable model adapter.
3. Resolve context and discover only active capabilities matching country and language.
4. Select the registered agent and create an action plan with required fields and permissions.
5. Collect missing input; request grants and explicit confirmation for sensitive actions.
6. Execute only through the service adapter after server-side authentication, authorization, confirmation, and idempotency checks exist.
7. Verify the external result, record an audit event, and return a truthful result through the response envelope.

## Registry and model evolution process

1. Define a new service/action or model capability with a stable identifier and semantic version. Declare required/optional inputs, output contract, supported countries/languages, permissions, confirmation policy, and adapter.
2. Validate schemas and permissions in a sandbox. Model adapters must implement the existing capability protocol and return normalized outputs; never branch domain logic on vendor names.
3. Add the capability as inactive, run compatibility/security review, and verify it cannot be discovered outside its allowed country/language or execute without permission.
4. Activate through persisted registry configuration. Preserve old versions during a migration window; clients request/receive explicit versions.
5. Monitor success, failure, latency, and provider health. Roll back by deactivating the version; do not retry non-idempotent or sensitive work without a deduplication key.

## API discovery endpoints in this scaffold

- `GET /api/v1/registry/services?country_code=IN&language=en`
- `GET /api/v1/registry/agents?country_code=IN&language=en`
- `GET /api/v1/registry/countries`
- `GET /api/v1/registry/languages`
- `POST /api/v1/runtime/plan`
- `POST /api/v1/chat` now returns a capability-backed plan in addition to intent and agent.

Registry data is currently in code and process memory, intentionally read-only. The PDF's developer registration, plugin marketplace, OAuth, security review, persistence, regional hosting/data residency, Android keyboard/share/intent integration, external application SDKs, and production execution/verification are later phases. Public self-registration or privileged execution is not enabled in this scaffold.

## Remaining implementation stages

- **MVP:** dynamic in-process registry, model adapter protocol, universal context, planning and safe mock workflows.
- **Multi-application:** authenticated application registry, capability publishing, web/Android SDK, share/deep-link/intent adapters, scoped application context.
- **Developer platform:** sandbox, agent/plugin lifecycle, security validation, OAuth/OIDC and scoped credentials, persistent versioned registries.
- **Global platform:** country/language configuration, regional control plane and routing, data-residency controls, region-specific providers and policy.

The model registry/provider deployment process must not bypass the user's permission center, app permissions, confirmation, audit, or verification stages.
