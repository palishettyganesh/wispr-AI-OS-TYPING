"""Universal request context and safe action planning primitives."""

from uuid import uuid4

from pydantic import BaseModel, Field

from app.core.registry import actions_for_intent, agent_for_intent


class UniversalContext(BaseModel):
    input_type: str = "text"
    content: str
    language: str = "en"
    country_code: str = "IN"
    user_id: str | None = None
    source: str = "web"
    device: dict = Field(default_factory=dict)
    application: dict = Field(default_factory=dict)
    screen_context: dict = Field(default_factory=dict)
    location: dict | None = None
    conversation: dict = Field(default_factory=dict)
    permissions: list[str] = Field(default_factory=list)


def create_plan(intent: str, context: UniversalContext, confidence: float) -> dict:
    discovered = actions_for_intent(intent, context.country_code, context.language)
    if confidence < 0.5 or not discovered:
        return {
            "plan_id": str(uuid4()), "status": "NEEDS_CLARIFICATION",
            "intent": intent, "agent": None, "service": None, "action": None,
            "missing_inputs": [], "required_permissions": [], "confirmation_required": False,
            "reason": "The intent is uncertain or no active capability matches this country and language.",
        }

    action = discovered[0]
    supplied = context.conversation.get("collected_fields", {})
    missing_inputs = [key for key in action["required_inputs"] if key not in supplied and not (key == "location" and context.location)]
    granted = set(context.permissions)
    missing_permissions = [permission for permission in action["permissions"] if permission not in granted]
    status = "NEEDS_INPUT" if missing_inputs else "PERMISSION_REQUIRED" if missing_permissions else "CONFIRMATION_REQUIRED" if action["confirmation_required"] else "READY"
    return {
        "plan_id": str(uuid4()), "status": status, "intent": intent,
        "agent": agent_for_intent(intent, context.country_code, context.language),
        "service": action["service_id"], "action": action["action_id"],
        "missing_inputs": missing_inputs, "required_permissions": action["permissions"],
        "missing_permissions": missing_permissions,
        "confirmation_required": action["confirmation_required"],
        "action_version": action["version"],
        "execution_allowed": False,
    }
