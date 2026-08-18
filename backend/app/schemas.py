from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, EmailStr, Field


class EducationItem(BaseModel):
    degree: str = ""
    university: str = ""
    graduation_year: str = ""


class PastCompanyItem(BaseModel):
    name: str = ""
    role: str = ""
    duration: str = ""


class ExtractedCandidateData(BaseModel):
    name: str
    email: EmailStr
    phone: str = ""
    education: list[EducationItem] = Field(default_factory=list)
    skill_set: list[str] = Field(default_factory=list)
    past_companies: list[PastCompanyItem] = Field(default_factory=list)
    summary: str = ""


class LoginRequest(BaseModel):
    username: str
    password: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"


class NotesUpdateRequest(BaseModel):
    screening_notes: str


class CandidateResponse(BaseModel):
    id: UUID
    name: str
    email: EmailStr
    phone: str | None
    summary: str | None
    education: list[EducationItem]
    skill_set: list[str]
    past_companies: list[PastCompanyItem]
    original_filename: str
    screening_notes: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}
