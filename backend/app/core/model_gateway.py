from dataclasses import dataclass
from enum import StrEnum
from typing import Protocol


class ModelType(StrEnum):
    CHAT = "CHAT"
    INTENT_CLASSIFIER = "INTENT_CLASSIFIER"
    EMBEDDING = "EMBEDDING"
    SPEECH_TO_TEXT = "SPEECH_TO_TEXT"
    TEXT_TO_SPEECH = "TEXT_TO_SPEECH"
    TRANSLATION = "TRANSLATION"
    OCR = "OCR"
    VISION = "VISION"


@dataclass
class IntentResult:
    intent: str
    confidence: float


class ModelGateway(Protocol):
    provider_name: str

    async def classify_intent(self, message: str, language: str) -> IntentResult: ...


class MockModelGateway:
    """Deterministic, explicitly non-production model implementation."""

    provider_name = "mock"

    async def classify_intent(self, message: str, language: str) -> IntentResult:
        text = message.casefold()
        rules = (
            (("complaint", "water", "street", "garbage", "light", "road"), "CREATE_COMPLAINT"),
            (("track", "status", "where is my request"), "TRACK_COMPLAINT"),
            (("income certificate", "certificate"), "INCOME_CERTIFICATE"),
            (("scholarship", "scheme", "eligible"), "CHECK_SCHEME"),
            (("office", "route", "directions", "nearby"), "FIND_OFFICE"),
        )
        for phrases, intent in rules:
            if any(phrase in text for phrase in phrases):
                return IntentResult(intent=intent, confidence=0.78)
        return IntentResult(intent="UNKNOWN", confidence=0.2)
