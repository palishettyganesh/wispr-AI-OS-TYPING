"""Data-driven capability, service, agent, language, and country registries.

These in-memory definitions are seed data for the MVP. Production registration
must add authenticated developer identity, validation, review, and persistence.
"""

from dataclasses import dataclass


@dataclass(frozen=True)
class ActionDefinition:
    action_id: str
    description: str
    required_inputs: tuple[str, ...] = ()
    optional_inputs: tuple[str, ...] = ()
    permissions: tuple[str, ...] = ()
    confirmation_required: bool = False
    version: str = "1.0.0"


@dataclass(frozen=True)
class ServiceDefinition:
    service_id: str
    name: str
    country_codes: tuple[str, ...]
    languages: tuple[str, ...]
    actions: tuple[ActionDefinition, ...]
    version: str = "1.0.0"
    status: str = "ACTIVE"
    integration_level: str = "SERVICE"


@dataclass(frozen=True)
class AgentDefinition:
    agent_id: str
    name: str
    domain: str
    supported_intents: tuple[str, ...]
    permissions: tuple[str, ...] = ()
    country_codes: tuple[str, ...] = ("IN",)
    languages: tuple[str, ...] = ("en", "te", "hi")
    version: str = "1.0.0"
    status: str = "ACTIVE"


LANGUAGES = {
    "en": {"name": "English", "countries": ["IN", "US", "UK"], "supported": True, "fallback": None},
    "te": {"name": "Telugu", "countries": ["IN"], "supported": True, "fallback": "en"},
    "hi": {"name": "Hindi", "countries": ["IN"], "supported": True, "fallback": "en"},
}

COUNTRIES = {
    "IN": {
        "country_code": "IN", "name": "India", "languages": ["en", "te", "hi"],
        "currency": "INR", "timezone": "Asia/Kolkata", "service_ids": ["civic", "government", "schemes"],
    },
}

SERVICES = (
    ServiceDefinition(
        service_id="civic", name="Civic Services", country_codes=("IN",), languages=("en", "te", "hi"),
        actions=(
            ActionDefinition("CREATE_COMPLAINT", "Prepare a civic complaint", ("complaint_type", "description", "location"), ("photo",), ("civic.complaint.create",), True),
            ActionDefinition("TRACK_COMPLAINT", "Track a civic complaint", ("complaint_id",)),
        ),
    ),
    ServiceDefinition(
        service_id="government", name="Government Services", country_codes=("IN",), languages=("en", "te", "hi"),
        actions=(
            ActionDefinition("CASTE_CERTIFICATE", "Get caste certificate application guidance", ("district",)),
        ),
    ),
    ServiceDefinition(
        service_id="income-certificate", name="Income Certificate", country_codes=("IN",), languages=("en", "te", "hi"),
        actions=(ActionDefinition("INCOME_CERTIFICATE", "Prepare an income certificate application", ("applicant_name", "district", "purpose", "documents"), ("language",), ("government.application.submit",), True),),
    ),
    ServiceDefinition(
        service_id="schemes", name="Banking and Schemes", country_codes=("IN",), languages=("en", "te", "hi"),
        actions=(ActionDefinition("CHECK_SCHEME", "Check scheme guidance against user-provided details", ("scheme_or_need",), ("age", "income", "occupation", "location")),),
    ),
    ServiceDefinition(
        service_id="navigation", name="Navigation", country_codes=("IN", "US", "UK"), languages=("en", "te", "hi"),
        actions=(ActionDefinition("FIND_OFFICE", "Find a relevant service office", ("purpose", "location")), ActionDefinition("GET_ROUTE", "Get a route to a destination", ("origin", "destination"))),
    ),
)

AGENTS = (
    AgentDefinition("civic_agent", "Civic Agent", "civic", ("CREATE_COMPLAINT", "TRACK_COMPLAINT"), ("civic.complaint.create",)),
    AgentDefinition("government_agent", "Government Agent", "government", ("INCOME_CERTIFICATE", "CASTE_CERTIFICATE"), ("government.application.submit",)),
    AgentDefinition("banking_agent", "Banking and Scheme Agent", "schemes", ("CHECK_SCHEME",)),
    AgentDefinition("navigation_agent", "Navigation Agent", "navigation", ("FIND_OFFICE", "GET_ROUTE")),
)


def list_services(country_code: str | None = None, language: str | None = None) -> list[dict]:
    result = []
    for service in SERVICES:
        if country_code and country_code.upper() not in service.country_codes:
            continue
        if language and language.lower() not in service.languages:
            continue
        result.append(service_to_dict(service))
    return result


def service_to_dict(service: ServiceDefinition) -> dict:
    return {
        "service_id": service.service_id, "name": service.name,
        "country_codes": list(service.country_codes), "languages": list(service.languages),
        "version": service.version, "status": service.status,
        "integration_level": service.integration_level,
        "actions": [action_to_dict(action, service.service_id) for action in service.actions],
    }


def action_to_dict(action: ActionDefinition, service_id: str) -> dict:
    return {
        "action_id": action.action_id, "service_id": service_id,
        "description": action.description, "required_inputs": list(action.required_inputs),
        "optional_inputs": list(action.optional_inputs), "permissions": list(action.permissions),
        "confirmation_required": action.confirmation_required, "version": action.version,
    }


def list_agents(country_code: str | None = None, language: str | None = None) -> list[dict]:
    return [
        {"agent_id": a.agent_id, "name": a.name, "domain": a.domain,
         "supported_intents": list(a.supported_intents), "permissions": list(a.permissions),
         "country_codes": list(a.country_codes), "languages": list(a.languages),
         "version": a.version, "status": a.status}
        for a in AGENTS
        if (not country_code or country_code.upper() in a.country_codes)
        and (not language or language.lower() in a.languages)
    ]


def actions_for_intent(intent: str, country_code: str = "IN", language: str = "en") -> list[dict]:
    return [
        action_to_dict(action, service.service_id)
        for service in SERVICES
        if country_code.upper() in service.country_codes and language.lower() in service.languages
        for action in service.actions if action.action_id == intent
    ]


def agent_for_intent(intent: str, country_code: str = "IN", language: str = "en") -> str | None:
    for agent in AGENTS:
        if intent in agent.supported_intents and country_code.upper() in agent.country_codes and language.lower() in agent.languages:
            return agent.agent_id
    return None
