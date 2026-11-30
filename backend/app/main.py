from contextlib import asynccontextmanager
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.demo_api import router as demo_router
from app.core.model_gateway import ModelProviderError, create_model_gateway
from app.core.registry import COUNTRIES, LANGUAGES, agent_for_intent, list_agents, list_services as registry_services
from app.core.runtime import UniversalContext, create_plan
from app.schemas import ApiResponse, ChatRequest, ComplaintCreate, IncomeCertificateStart, RuntimePlanRequest

model_gateway = create_model_gateway(settings.model_provider)
complaints: dict[str, dict] = {}

@asynccontextmanager
async def lifespan(_: FastAPI):
    yield


app = FastAPI(title=settings.app_name, version="0.1.0", description="Mock-first AI OS API scaffold", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type", "Idempotency-Key"],
)
app.include_router(demo_router)


def ok(data, message: str = "Request completed successfully") -> ApiResponse:
    return ApiResponse(success=True, data=data, message=message, error=None)


@app.get("/", response_model=ApiResponse)
async def root():
    return ok({"service": "AI OS API", "health": "/health", "docs": "/docs"})


@app.get("/health", response_model=ApiResponse)
async def health():
    return ok({"backend": "healthy", "mode": "mock" if settings.mock_mode else "configured"})


@app.get(f"{settings.api_prefix}/system/status", response_model=ApiResponse)
async def system_status():
    return ok({"backend": "healthy", "database": "not_configured", "redis": "not_configured", "model_gateway": model_gateway.provider_name})


@app.get(f"{settings.api_prefix}/services", response_model=ApiResponse)
async def list_services(country_code: str | None = None, language: str | None = None):
    return ok(registry_services(country_code, language))


@app.get(f"{settings.api_prefix}/services/{{service_id}}", response_model=ApiResponse)
async def get_service(service_id: str):
    service = next((item for item in registry_services() if item["service_id"] == service_id), None)
    if service is None:
        raise HTTPException(status_code=404, detail={"code": "SERVICE_NOT_FOUND", "message": "Service was not found"})
    return ok(service)


@app.get(f"{settings.api_prefix}/registry/services", response_model=ApiResponse)
async def discover_services(country_code: str | None = None, language: str | None = None):
    return ok(registry_services(country_code, language))


@app.get(f"{settings.api_prefix}/registry/agents", response_model=ApiResponse)
async def discover_agents(country_code: str | None = None, language: str | None = None):
    return ok(list_agents(country_code, language))


@app.get(f"{settings.api_prefix}/registry/countries", response_model=ApiResponse)
async def list_countries():
    return ok(list(COUNTRIES.values()))


@app.get(f"{settings.api_prefix}/registry/languages", response_model=ApiResponse)
async def list_languages():
    return ok([{"language_code": code, **details} for code, details in LANGUAGES.items()])


@app.post(f"{settings.api_prefix}/runtime/plan", response_model=ApiResponse)
async def plan_action(body: RuntimePlanRequest):
    context = UniversalContext(**body.model_dump())
    try:
        intent_result = await model_gateway.classify_intent(context.content, context.language)
    except ModelProviderError as error:
        raise HTTPException(status_code=502, detail={"code": "MODEL_PROVIDER_ERROR", "message": str(error)}) from None
    plan = create_plan(intent_result.intent, context, intent_result.confidence)
    context_summary = {"input_type": context.input_type, "language": context.language, "country_code": context.country_code, "source": context.source}
    return ok({"context": context_summary, "intent": {"intent": intent_result.intent, "confidence": intent_result.confidence}, "plan": plan}, "Action plan prepared; no action was executed")


@app.post(f"{settings.api_prefix}/chat", response_model=ApiResponse)
async def chat(body: ChatRequest):
    try:
        result = await model_gateway.classify_intent(body.message, body.language)
    except ModelProviderError as error:
        raise HTTPException(status_code=502, detail={"code": "MODEL_PROVIDER_ERROR", "message": str(error)}) from None
    context = UniversalContext(
        input_type=body.input_type, content=body.message, language=body.language,
        country_code=body.country_code, user_id=body.user_id, source=body.source,
        device=body.device, application=body.application, screen_context=body.screen_context,
        location=body.location, conversation={"session_id": body.session_id, "collected_fields": body.collected_fields},
        permissions=body.permissions,
    )
    plan = create_plan(result.intent, context, result.confidence)
    agent = agent_for_intent(result.intent, body.country_code, body.language)
    if plan["status"] == "NEEDS_CLARIFICATION":
        response = result.response or "Could you tell me a little more about the service you need?"
        next_action = "CLARIFY"
    elif plan["status"] == "NEEDS_INPUT":
        response = result.response or "I found a matching service. Please provide the missing details before we continue."
        next_action = "PROVIDE_INPUT"
    elif plan["status"] == "PERMISSION_REQUIRED":
        response = result.response or "I found a matching service. Review and grant the listed permission before continuing."
        next_action = "REQUEST_PERMISSION"
    elif plan["status"] == "CONFIRMATION_REQUIRED":
        response = result.response or "I prepared the action. Review its details and confirm before it can be submitted."
        next_action = "CONFIRM_ACTION"
    else:
        response = result.response or f"I can help prepare this request with the {agent.replace('_', ' ') if agent else 'service'} (demo)."
        next_action = "START_SERVICE"
    return ok({"intent": result.intent, "confidence": result.confidence, "agent": agent, "response": response, "requires_confirmation": plan["status"] == "CONFIRMATION_REQUIRED", "next_action": next_action, "plan": plan, "session_id": body.session_id or str(uuid4()), "model_provider": model_gateway.provider_name}, "Demo assistant response; no action was executed")


@app.post(f"{settings.api_prefix}/complaints", response_model=ApiResponse, status_code=201)
async def create_complaint(body: ComplaintCreate):
    complaint_id = f"CMP-{uuid4().hex[:8].upper()}"
    now = datetime.now(UTC).isoformat()
    complaint = {"complaint_id": complaint_id, "complaint_type": body.complaint_type, "description": body.description, "location": body.location, "photo_name": body.photo_name, "department": "Civic Services Department", "priority": "NORMAL", "status": "SUBMITTED", "created_at": now, "timeline": [{"status": "SUBMITTED", "at": now, "detail": "Demo request received"}], "demo": True}
    complaints[complaint_id] = complaint
    return ok(complaint, "Demo complaint created; no department was contacted")


@app.get(f"{settings.api_prefix}/complaints", response_model=ApiResponse)
async def list_complaints():
    return ok(list(complaints.values()))


@app.get(f"{settings.api_prefix}/complaints/{{complaint_id}}", response_model=ApiResponse)
async def get_complaint(complaint_id: str):
    complaint = complaints.get(complaint_id)
    if complaint is None:
        raise HTTPException(status_code=404, detail={"code": "REQUEST_NOT_FOUND", "message": "No demo request matches this ID"})
    return ok(complaint)


@app.post(f"{settings.api_prefix}/services/income-certificate/start", response_model=ApiResponse, status_code=201)
async def start_income_certificate(body: IncomeCertificateStart):
    request_id = f"INC-{uuid4().hex[:8].upper()}"
    return ok({"request_id": request_id, "service_id": "income-certificate", "applicant_name": body.applicant_name, "district": body.district, "purpose": body.purpose, "status": "DRAFT", "next_step": "DOCUMENTS", "demo": True}, "Demo application draft created; it has not been filed")
