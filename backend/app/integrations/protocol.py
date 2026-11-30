"""Provider-neutral contract for external service integrations.

Implement one adapter per approved provider. Provider URLs and credentials must
come from trusted server configuration, never request input or browser code.
"""

from dataclasses import dataclass, field
from typing import Any, Protocol


@dataclass(frozen=True)
class AdapterResult:
    outcome: str
    data: dict[str, Any] = field(default_factory=dict)
    provider_reference: str | None = None
    message: str = ""


class ServiceAdapter(Protocol):
    service_id: str
    provider_name: str

    async def execute(
        self,
        action_id: str,
        inputs: dict[str, Any],
        *,
        idempotency_key: str,
    ) -> AdapterResult: ...


class IntegrationNotConfigured(RuntimeError):
    """Raised when a capability has no approved provider implementation."""


class AdapterRegistry:
    """Process-local adapter registry; production entries require review/config."""

    def __init__(self) -> None:
        self._adapters: dict[str, ServiceAdapter] = {}

    def register(self, adapter: ServiceAdapter) -> None:
        if adapter.service_id in self._adapters:
            raise ValueError(f"An adapter is already registered for '{adapter.service_id}'")
        self._adapters[adapter.service_id] = adapter

    def get(self, service_id: str) -> ServiceAdapter:
        adapter = self._adapters.get(service_id)
        if adapter is None:
            raise IntegrationNotConfigured(f"No approved adapter for '{service_id}'")
        return adapter

    def available_services(self) -> list[str]:
        return sorted(self._adapters)
