from contextlib import asynccontextmanager
from datetime import UTC, datetime
from uuid import uuid4

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.core.agent_router import route_intent
from app.core.model_gateway import MockModelGateway
from app.schemas import ApiResponse, ChatRequest, ComplaintCreate, IncomeCertificateStart

model_gateway = MockModelGateway()
complaints: dict[str, dict] = {}

SERVICES = [
    {"id": "income-certificate", "title": "Income Certificate", "category": "Certificates", "agent": "government_agent"},
    {"id": "civic-complaint", "title": "Civic Complaint", "category": "Complaints", "agent": "civic_agent"},
    {"id": "schemes", "title": "Banking & Schemes", "category": "Welfare", "agent": "banking_agent"},
]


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


def ok(data, message: str = "Request completed successfully") -> ApiResponse:
    return ApiResponse(success=True, data=data, message=message, error=None)


@app.get("/health", response_model=ApiResponse)
async def health():
    return ok({"backend": "healthy", "mode": "mock" if settings.mock_mode else "configured"})


@app.get(f"{settings.api_prefix}/system/status", response_model=ApiResponse)
async def system_status():
    return ok({"backend": "healthy", "database": "not_configured", "redis": "not_configured", "model_gateway": model_gateway.provider_name})


@app.get(f"{settings.api_prefix}/services", response_model=ApiResponse)
async def list_services():
    return ok(SERVICES)


@app.get(f"{settings.api_prefix}/services/{{service_id}}", response_model=ApiResponse)
async def get_service(service_id: str):
    service = next((item for item in SERVICES if item["id"] == service_id), None)
    if service is None:
        raise HTTPException(status_code=404, detail={"code": "SERVICE_NOT_FOUND", "message": "Service was not found"})
    return ok(service)


@app.post(f"{settings.api_prefix}/chat", response_model=ApiResponse)
async def chat(body: ChatRequest):
    result = await model_gateway.classify_intent(body.message, body.language)
    agent = route_intent(result.intent)
    if result.confidence < 0.5:
        response = "Could you tell me a little more about the service you need?"
        next_action = "CLARIFY"
    else:
        response = f"I can help prepare this request with the {agent.replace('_', ' ') if agent else 'service'} (demo)."
        next_action = "START_SERVICE" if result.intent != "UNKNOWN" else "CLARIFY"
    return ok({"intent": result.intent, "confidence": result.confidence, "agent": agent, "response": response, "requires_confirmation": False, "next_action": next_action, "session_id": body.session_id or str(uuid4()), "model_provider": model_gateway.provider_name}, "Demo assistant response")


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
