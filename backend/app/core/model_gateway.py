import asyncio
import json
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen
from dataclasses import dataclass
from enum import StrEnum
from typing import Protocol

from app.config import settings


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
    response: str | None = None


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


class ModelProviderError(RuntimeError):
    """Safe, provider-neutral model configuration or request failure."""


class GeminiModelGateway:
    """Optional Gemini REST adapter; credentials stay in the backend process."""

    provider_name = "gemini"
    _intents = (
        "CREATE_COMPLAINT", "TRACK_COMPLAINT", "INCOME_CERTIFICATE",
        "CHECK_SCHEME", "FIND_OFFICE", "UNKNOWN",
    )

    def __init__(self, api_key: str, model: str, timeout_seconds: float) -> None:
        if not api_key.strip():
            raise ModelProviderError("GEMINI_API_KEY must be set to use the Gemini provider")
        if not model.strip():
            raise ModelProviderError("GEMINI_MODEL must be set to use the Gemini provider")
        self._api_key = api_key
        self._model = model.strip()
        self._timeout_seconds = timeout_seconds

    async def classify_intent(self, message: str, language: str) -> IntentResult:
        return await asyncio.to_thread(self._classify_intent, message, language)

    def _classify_intent(self, message: str, language: str) -> IntentResult:
        schema = {
            "type": "OBJECT",
            "properties": {
                "intent": {"type": "STRING", "enum": list(self._intents)},
                "confidence": {"type": "NUMBER"},
                "response": {"type": "STRING"},
            },
            "required": ["intent", "confidence", "response"],
        }
        prompt = (
            "Classify the user's request for an educational AI OS prototype. "
            "Do not claim to perform actions. Return a brief, helpful reply in the requested language. "
            f"Choose exactly one intent from: {', '.join(self._intents)}. "
            "Use UNKNOWN when uncertain and keep confidence between 0 and 1.\n"
            f"Requested language: {language}\nUser request: {message}"
        )
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{quote(self._model, safe='-_.')}:generateContent"
        request = Request(
            url,
            data=json.dumps({
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {"responseMimeType": "application/json", "responseSchema": schema},
            }).encode("utf-8"),
            headers={"Content-Type": "application/json", "x-goog-api-key": self._api_key},
            method="POST",
        )
        try:
            with urlopen(request, timeout=self._timeout_seconds) as result:
                payload = json.loads(result.read().decode("utf-8"))
            text = payload["candidates"][0]["content"]["parts"][0]["text"]
            data = json.loads(text)
            intent = data.get("intent")
            if intent not in self._intents:
                raise ValueError("invalid intent")
            confidence = float(data.get("confidence", 0))
            if not 0 <= confidence <= 1:
                raise ValueError("invalid confidence")
            response = data.get("response")
            if not isinstance(response, str) or not response.strip():
                raise ValueError("invalid response")
            return IntentResult(intent=intent, confidence=confidence, response=response.strip())
        except HTTPError as error:
            # Do not expose the provider response: it may contain request or account details.
            raise ModelProviderError(f"Gemini request failed with HTTP {error.code}") from None
        except (URLError, TimeoutError):
            raise ModelProviderError("Gemini could not be reached before the request timed out") from None
        except (KeyError, IndexError, TypeError, ValueError, json.JSONDecodeError):
            raise ModelProviderError("Gemini returned a response the AI OS could not use") from None


def create_model_gateway(provider: str) -> ModelGateway:
    """Select an explicitly installed adapter; never silently fake a provider."""
    if provider.casefold() == "mock":
        return MockModelGateway()
    if provider.casefold() == "gemini":
        return GeminiModelGateway(
            settings.gemini_api_key or "",
            settings.gemini_model,
            settings.gemini_timeout_seconds,
        )
    raise ValueError(f"Model provider '{provider}' has no installed adapter")
