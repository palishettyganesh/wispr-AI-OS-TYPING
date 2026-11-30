"""Mock-first endpoints covering the backend PRD's teaching flows.

All records live only in process memory. These endpoints demonstrate API
contracts and workflows; they do not contact real users, agencies, providers,
devices, or emergency services.
"""

from datetime import UTC, datetime
from uuid import uuid4

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

from app.schemas import ApiResponse

router = APIRouter(prefix="/api/v1")

documents: dict[str, dict] = {}
service_requests: dict[str, dict] = {}
sensor_readings: list[dict] = []
iot_alerts: dict[str, dict] = {}
demo_contacts: dict[str, dict] = {
    "contact-001": {"id": "contact-001", "name": "Demo trusted contact", "relation": "Family", "phone": "Not connected"},
}
notifications: list[dict] = [
    {"id": "notice-001", "type": "TASK", "title": "Welcome to the AI OS demo", "message": "Explore the mock API workflows.", "read": False},
]
audit_events: list[dict] = []
accessibility_preferences: dict[str, object] = {
    "preferred_input": "text", "preferred_output": "text", "subtitle_enabled": True,
    "tts_enabled": False, "font_size": "default", "language": "en",
}


class VoiceDemoRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=4000, description="Text standing in for an audio transcript in this mock endpoint")
    language: str = "en"
    output_language: str | None = None


class DocumentDemoUpload(BaseModel):
    filename: str = Field(min_length=1, max_length=240)
    document_type: str = "general"


class EligibilityRequest(BaseModel):
    age: int | None = Field(default=None, ge=0, le=120)
    income: float | None = Field(default=None, ge=0)
    occupation: str | None = None
    location: str | None = None
    scheme_id: str | None = None


class EducationSearchRequest(BaseModel):
    query: str = Field(min_length=1, max_length=300)
    category: str | None = None


class NavigationRequest(BaseModel):
    purpose: str = Field(min_length=1, max_length=300)
    latitude: float | None = Field(default=None, ge=-90, le=90)
    longitude: float | None = Field(default=None, ge=-180, le=180)


class EmergencyRequest(BaseModel):
    category: str = Field(min_length=1, max_length=80)
    location_sharing_requested: bool = False


class AccessibilityUpdate(BaseModel):
    preferred_input: str | None = None
    preferred_output: str | None = None
    subtitle_enabled: bool | None = None
    tts_enabled: bool | None = None
    font_size: str | None = None
    language: str | None = None


class IoTEventRequest(BaseModel):
    device_id: str = Field(min_length=1, max_length=100)
    sensor_type: str = Field(min_length=1, max_length=100)
    value: float
    unit: str = Field(min_length=1, max_length=30)
    location: dict[str, float] | None = None
    timestamp: datetime | None = None


class ContactRequest(BaseModel):
    name: str = Field(min_length=1, max_length=160)
    relation: str = Field(default="Other", max_length=80)
    phone: str = Field(default="Not connected", max_length=40)


class WorkerActionRequest(BaseModel):
    note: str = Field(min_length=1, max_length=1000)
    status: str = "IN_PROGRESS"


def ok(data, message: str = "Demo request completed") -> ApiResponse:
    return ApiResponse(success=True, data=data, message=message, error=None)


def add_audit(action: str, outcome: str, reference: str | None = None) -> None:
    audit_events.append({"event_id": str(uuid4()), "action": action, "outcome": outcome, "reference": reference, "at": datetime.now(UTC).isoformat(), "demo": True})


@router.post("/voice", response_model=ApiResponse)
async def process_voice_demo(body: VoiceDemoRequest):
    """Accept a supplied transcript as a stand-in for ASR audio processing."""
    return ok({"transcript": body.transcript, "language": body.language, "intent": "MOCK_TRANSCRIPT", "response_text": "Transcript received by the mock voice pipeline.", "audio_url": None, "subtitle": body.transcript, "requires_confirmation": False, "next_action": "REVIEW_DEMO", "pipeline": ["transcript_received", "language_tagged", "response_prepared"], "demo": True})


@router.post("/services/{service_id}/start", response_model=ApiResponse, status_code=201)
async def start_demo_service(service_id: str, body: dict):
    request_id = f"REQ-{uuid4().hex[:8].upper()}"
    record = {"request_id": request_id, "service_id": service_id, "status": "DRAFT", "collected_fields": body, "timeline": [{"status": "DRAFT", "at": datetime.now(UTC).isoformat()}], "demo": True}
    service_requests[request_id] = record
    add_audit("SERVICE_REQUEST_STARTED", "SUCCESS", request_id)
    return ok(record, "Demo request draft created")


@router.get("/services/requests", response_model=ApiResponse)
async def list_demo_service_requests():
    return ok(list(service_requests.values()))


@router.get("/services/requests/{request_id}", response_model=ApiResponse)
async def get_demo_service_request(request_id: str):
    record = service_requests.get(request_id)
    if record is None:
        raise HTTPException(status_code=404, detail={"code": "REQUEST_NOT_FOUND", "message": "Demo request was not found"})
    return ok(record)


@router.post("/documents/upload", response_model=ApiResponse, status_code=201)
async def upload_document_demo(body: DocumentDemoUpload):
    document_id = f"DOC-{uuid4().hex[:8].upper()}"
    record = {"document_id": document_id, "filename": body.filename, "document_type": body.document_type, "status": "DEMO_READY", "private_storage": False, "demo": True}
    documents[document_id] = record
    add_audit("DOCUMENT_DEMO_ADDED", "SUCCESS", document_id)
    return ok(record, "Demo document record created; no file was uploaded")


@router.get("/documents", response_model=ApiResponse)
async def list_demo_documents():
    return ok(list(documents.values()))


@router.get("/documents/{document_id}", response_model=ApiResponse)
async def get_demo_document(document_id: str):
    record = documents.get(document_id)
    if record is None:
        raise HTTPException(status_code=404, detail={"code": "DOCUMENT_NOT_FOUND", "message": "Demo document was not found"})
    return ok(record)


@router.delete("/documents/{document_id}", response_model=ApiResponse)
async def delete_demo_document(document_id: str):
    if documents.pop(document_id, None) is None:
        raise HTTPException(status_code=404, detail={"code": "DOCUMENT_NOT_FOUND", "message": "Demo document was not found"})
    add_audit("DOCUMENT_DEMO_REMOVED", "SUCCESS", document_id)
    return ok({"document_id": document_id, "deleted": True, "demo": True})


@router.post("/documents/{document_id}/ocr", response_model=ApiResponse)
async def run_demo_ocr(document_id: str):
    record = documents.get(document_id)
    if record is None:
        raise HTTPException(status_code=404, detail={"code": "DOCUMENT_NOT_FOUND", "message": "Demo document was not found"})
    return ok({"document_id": document_id, "task_status": "COMPLETED", "provider": "mock_ocr", "fields": {"name": "Sample Applicant", "document_type": record["document_type"], "review_required": True}, "demo": True}, "Sample OCR result; no file was processed")


SCHEME_DEMOS = [
    {"scheme_id": "student-support", "name": "Student Support Example", "category": "Education", "country_code": "IN", "rules_status": "SAMPLE_ONLY"},
    {"scheme_id": "farmer-support", "name": "Farmer Support Example", "category": "Agriculture", "country_code": "IN", "rules_status": "SAMPLE_ONLY"},
]


@router.get("/schemes", response_model=ApiResponse)
async def list_demo_schemes():
    return ok(SCHEME_DEMOS)


@router.get("/schemes/{scheme_id}", response_model=ApiResponse)
async def get_demo_scheme(scheme_id: str):
    scheme = next((item for item in SCHEME_DEMOS if item["scheme_id"] == scheme_id), None)
    if scheme is None:
        raise HTTPException(status_code=404, detail={"code": "SCHEME_NOT_FOUND", "message": "Demo scheme was not found"})
    return ok(scheme)


@router.post("/schemes/eligibility", response_model=ApiResponse)
async def check_demo_eligibility(body: EligibilityRequest):
    return ok({"result": "MORE_INFORMATION_REQUIRED", "provided_fields": body.model_dump(exclude_none=True), "rules_status": "SAMPLE_ONLY", "message": "This demo does not decide official eligibility."})


@router.post("/schemes/search", response_model=ApiResponse)
async def search_demo_schemes(body: dict):
    query = str(body.get("query", "")).casefold()
    matches = [item for item in SCHEME_DEMOS if not query or query in item["name"].casefold() or query in item["category"].casefold()]
    return ok(matches)


@router.get("/education/search", response_model=ApiResponse)
async def search_demo_education(query: str):
    return ok({"query": query, "results": [{"title": "Sample scholarship guidance", "type": "scholarship"}, {"title": "Sample course finder", "type": "course"}], "demo": True})


@router.get("/education/courses", response_model=ApiResponse)
async def list_demo_courses():
    return ok([{"id": "course-demo-1", "title": "Digital Skills Example", "provider": "Sample provider"}])


@router.get("/education/scholarships", response_model=ApiResponse)
async def list_demo_scholarships():
    return ok([{"id": "scholarship-demo-1", "title": "Student Support Example", "official_rules": False}])


@router.get("/education/exams", response_model=ApiResponse)
async def list_demo_exams():
    return ok([{"id": "exam-demo-1", "title": "Public Exam Example", "date": None, "official_schedule": False}])


@router.post("/education/query", response_model=ApiResponse)
async def query_demo_education(body: EducationSearchRequest):
    return ok({"query": body.query, "category": body.category, "answer": "Sample education guidance. Verify dates and eligibility with the official provider.", "demo": True})


OFFICES = [{"office_id": "office-demo-1", "name": "Sample Service Centre", "address": "Demo Ward 12", "hours": "Example hours only", "country_code": "IN"}]


@router.get("/navigation/offices", response_model=ApiResponse)
async def list_demo_offices():
    return ok(OFFICES)


@router.post("/navigation/search", response_model=ApiResponse)
async def search_demo_navigation(body: NavigationRequest):
    return ok({"purpose": body.purpose, "office": OFFICES[0], "distance_km": 2.4, "estimated_minutes": 12, "route": "Sample route only", "required_documents": ["Check the relevant service checklist"], "coordinates_used": body.latitude is not None and body.longitude is not None, "demo": True})


@router.post("/navigation/purpose", response_model=ApiResponse)
async def plan_demo_visit(body: NavigationRequest):
    return await search_demo_navigation(body)


@router.post("/navigation/route", response_model=ApiResponse)
async def route_demo_navigation(body: dict):
    return ok({"origin": body.get("origin"), "destination": body.get("destination"), "route": "Sample route only", "estimated_minutes": 12, "demo": True})


@router.get("/contacts", response_model=ApiResponse)
async def list_demo_contacts():
    return ok(list(demo_contacts.values()))


@router.post("/contacts", response_model=ApiResponse, status_code=201)
async def add_demo_contact(body: ContactRequest):
    contact_id = f"contact-{uuid4().hex[:8]}"
    contact = {"id": contact_id, **body.model_dump(), "demo": True}
    demo_contacts[contact_id] = contact
    add_audit("CONTACT_DEMO_CREATED", "SUCCESS", contact_id)
    return ok(contact)


@router.get("/emergency/services", response_model=ApiResponse)
async def list_demo_emergency_services():
    return ok([{"category": item, "phone": "Not connected in prototype", "dispatch_enabled": False} for item in ["Police", "Ambulance", "Fire", "Women and child assistance"]])


@router.post("/emergency/trigger", response_model=ApiResponse)
async def request_demo_emergency(body: EmergencyRequest):
    return ok({"status": "CONFIRMATION_REQUIRED", "category": body.category, "location_sharing_requested": body.location_sharing_requested, "dispatch_enabled": False, "demo": True}, "Emergency action simulated; no call or dispatch was made")


@router.get("/accessibility", response_model=ApiResponse)
async def get_demo_accessibility():
    return ok(accessibility_preferences)


@router.patch("/accessibility", response_model=ApiResponse)
async def update_demo_accessibility(body: AccessibilityUpdate):
    accessibility_preferences.update(body.model_dump(exclude_none=True))
    return ok(accessibility_preferences, "Demo preferences updated for this process")


@router.post("/iot/events", response_model=ApiResponse, status_code=202)
async def receive_demo_iot_event(body: IoTEventRequest):
    reading = {"reading_id": str(uuid4()), **body.model_dump(mode="json"), "received_at": datetime.now(UTC).isoformat(), "demo": True}
    sensor_readings.append(reading)
    critical = body.sensor_type.casefold() == "water_level" and body.value < 20
    alert = None
    if critical:
        alert_id = f"ALERT-{uuid4().hex[:8].upper()}"
        alert = {"alert_id": alert_id, "device_id": body.device_id, "sensor_type": body.sensor_type, "value": body.value, "unit": body.unit, "status": "OPEN", "location": body.location, "created_at": reading["received_at"], "demo": True}
        iot_alerts[alert_id] = alert
        notifications.insert(0, {"id": f"notice-{uuid4().hex[:8]}", "type": "ALERT", "title": "Sample sensor alert", "message": f"{body.sensor_type} reading crossed the demo threshold.", "read": False})
    add_audit("IOT_EVENT_RECEIVED", "ALERT_CREATED" if critical else "READING_RECORDED", body.device_id)
    return ok({"reading": reading, "alert": alert, "threshold_result": "CRITICAL" if critical else "NORMAL", "demo": True}, "Mock sensor event processed")


@router.get("/iot/devices", response_model=ApiResponse)
async def list_demo_devices():
    device_ids = sorted({reading["device_id"] for reading in sensor_readings})
    return ok([{"device_id": device_id, "device_type": "demo_sensor", "status": "DEMO_ONLINE"} for device_id in device_ids])


@router.get("/iot/devices/{device_id}", response_model=ApiResponse)
async def get_demo_device(device_id: str):
    found = any(reading["device_id"] == device_id for reading in sensor_readings)
    if not found:
        raise HTTPException(status_code=404, detail={"code": "DEVICE_NOT_FOUND", "message": "No demo reading exists for this device"})
    return ok({"device_id": device_id, "device_type": "demo_sensor", "status": "DEMO_ONLINE"})


@router.get("/iot/readings", response_model=ApiResponse)
async def list_demo_readings():
    return ok(sensor_readings[-100:])


@router.get("/iot/alerts", response_model=ApiResponse)
async def list_demo_iot_alerts():
    return ok(list(iot_alerts.values()))


@router.get("/worker/dashboard", response_model=ApiResponse)
async def worker_demo_dashboard():
    return ok({"open_cases": 2, "open_iot_alerts": len(iot_alerts), "queue": "Sample field queue", "demo": True})


@router.get("/worker/complaints", response_model=ApiResponse)
async def worker_demo_complaints():
    return ok([{"complaint_id": "CMP-DEMO-001", "issue": "Water supply", "status": "ASSIGNED", "demo": True}])


@router.get("/worker/alerts", response_model=ApiResponse)
async def worker_demo_alerts():
    return ok(list(iot_alerts.values()))


@router.post("/worker/complaints/{complaint_id}/action", response_model=ApiResponse)
async def worker_demo_action(complaint_id: str, body: WorkerActionRequest):
    add_audit("WORKER_DEMO_ACTION", body.status, complaint_id)
    return ok({"complaint_id": complaint_id, "status": body.status, "note": body.note, "demo": True})


@router.get("/admin/dashboard", response_model=ApiResponse)
async def admin_demo_dashboard():
    return ok({"demo_users": 3, "sample_services": 4, "iot_alerts": len(iot_alerts), "audit_events": len(audit_events), "demo": True})


@router.get("/admin/audit-logs", response_model=ApiResponse)
async def list_demo_audit_events():
    return ok(audit_events[-100:])


@router.get("/notifications", response_model=ApiResponse)
async def list_demo_notifications():
    return ok(notifications)


@router.patch("/notifications/{notification_id}/read", response_model=ApiResponse)
async def mark_demo_notification_read(notification_id: str):
    item = next((notice for notice in notifications if notice["id"] == notification_id), None)
    if item is None:
        raise HTTPException(status_code=404, detail={"code": "NOTIFICATION_NOT_FOUND", "message": "Demo notification was not found"})
    item["read"] = True
    return ok(item)


@router.get("/system/services", response_model=ApiResponse)
async def get_demo_system_services():
    return ok({"api": "healthy", "database": "mock_memory", "redis": "not_configured", "mqtt": "not_configured", "models": "mock", "storage": "mock_metadata_only", "demo": True})
