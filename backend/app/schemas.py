from typing import Any

from pydantic import BaseModel, Field


class ApiError(BaseModel):
    code: str
    details: str | None = None


class ApiResponse(BaseModel):
    success: bool = True
    data: Any = None
    message: str = "Request completed successfully"
    error: ApiError | None = None


class ChatRequest(BaseModel):
    message: str = Field(min_length=1, max_length=4000)
    language: str = "en"
    session_id: str | None = None


class ComplaintCreate(BaseModel):
    complaint_type: str = Field(min_length=1, max_length=80)
    description: str = Field(min_length=5, max_length=4000)
    location: str = Field(min_length=1, max_length=500)
    photo_name: str | None = None


class IncomeCertificateStart(BaseModel):
    applicant_name: str = Field(min_length=1, max_length=200)
    district: str = Field(min_length=1, max_length=120)
    purpose: str = Field(min_length=1, max_length=300)
