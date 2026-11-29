AGENT_BY_INTENT = {
    "CREATE_COMPLAINT": "civic_agent",
    "TRACK_COMPLAINT": "civic_agent",
    "INCOME_CERTIFICATE": "government_agent",
    "CHECK_SCHEME": "banking_agent",
    "FIND_OFFICE": "navigation_agent",
    "GET_ROUTE": "navigation_agent",
    "EDUCATION_SEARCH": "education_agent",
    "DEVICE_ALERT": "iot_agent",
}


def route_intent(intent: str) -> str | None:
    return AGENT_BY_INTENT.get(intent)
