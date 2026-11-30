from app.core.registry import agent_for_intent


def route_intent(intent: str) -> str | None:
    """Resolve an agent from registry metadata, rather than a hard-coded map."""
    return agent_for_intent(intent)
