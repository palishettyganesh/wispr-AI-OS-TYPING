# Adding an external service

Use this process for an external website, app, government service, map provider, messaging provider, or hardware service. The backend exposes the provider-neutral `ServiceAdapter` contract in `protocol.py`; each provider implementation belongs in this folder and is registered by a trusted server configuration. Do not accept provider URLs, auth headers, or adapter code from API requests.

## Integration checklist

1. **Identify the target.** Record the service owner, official API/SDK docs, environment (sandbox/production), allowed use, support contact, rate limits, and data/privacy terms. Prefer an official API or SDK. If none exists, use a user-directed link rather than unauthorized site automation.
2. **Define capability metadata.** Add stable `service_id` and `action_id` values to `core/registry.py`. Specify version, country/language availability, required and optional inputs, output shape, data scopes, permissions, and whether confirmation is mandatory. Do not activate until an adapter and policy exist.
3. **Create a provider adapter.** Implement `ServiceAdapter.execute`. Validate and translate inputs at the boundary; keep provider-specific request/response formats inside this adapter. Return normalized `AdapterResult` values such as accepted, confirmed, rejected, or pending. Never put provider logic in route handlers or model prompts.
4. **Configure credentials safely.** Use the provider's sandbox credentials first. Store keys and OAuth client secrets in deployment-managed secret storage. Request least-privilege scopes; implement token refresh server-side. Never commit secret values, send them to the browser, or log them.
5. **Set server-owned network policy.** Use a fixed HTTPS base URL from trusted configuration, strict connect/read timeouts, TLS verification, response size limits, and an allowlist. Do not fetch arbitrary URLs supplied by users or models. Handle redirects carefully to prevent SSRF and credential leakage.
6. **Enforce authorization and consent.** Check user identity, role, app identity, capability, country policy, and granted scopes on the server. Obtain explicit user confirmation for sending, submitting, deleting, paying, or sharing location. Bind confirmation to the exact pending action and inputs; a frontend boolean is insufficient.
7. **Make execution safe.** Validate schemas, use idempotency keys for writes, prevent duplicate submissions, and retry only safe/idempotent operations. Treat provider timeouts as unknown outcomes until reconciled. Never silently repeat a sensitive action.
8. **Verify outcomes.** Normalize provider state and verify the resulting resource or status before saying an action completed. Distinguish accepted, pending, completed, rejected, and unknown. Persist the provider reference and append an audit event without storing unnecessary sensitive payloads.
9. **Test in sandbox and review.** Cover valid/invalid input, denied scope, expired credentials, rate limits, timeout, malformed responses, duplicate idempotency keys, partial success, and provider outage. Security review the adapter and data handling before activation.
10. **Roll out and operate.** Keep mock and real adapters behind the same capability contract. Deploy inactive first, enable for a small allowed scope, monitor latency/errors/rate limits, and retain a quick disable/rollback path. Version breaking capability changes and keep compatible versions during migration.

## Adapter implementation outline

```python
class ExampleProviderAdapter:
    service_id = "example-service"
    provider_name = "example-provider"

    async def execute(self, action_id, inputs, *, idempotency_key):
        # Validate action and inputs against the registered schema.
        # Use a fixed server-configured HTTPS endpoint and secret-managed auth.
        # Enforce timeout, response-size limit, and provider rate limits.
        # Normalize provider state; do not claim completion without verification.
        ...
```

The current adapter registry is process-local and is not connected to an execution endpoint. That is intentional: this project has no selected external service, provider contract, credentials, or production identity/consent system yet. Once a target is chosen, implement and review its adapter before enabling any action.

## Information needed to connect a real target

- External site/service name and the exact actions you want users to perform.
- Official API or SDK documentation and whether a sandbox account is available.
- Authentication method and requested scopes (share credential values only through secret storage, never chat or source files).
- Countries/languages and data fields that may be shared.
- Which actions need user confirmation and how success is verified.
