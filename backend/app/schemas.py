from pydantic import BaseModel
from typing import Optional, List
from datetime import datetime
from .models import RoleEnum, TicketStatusEnum

class UserBase(BaseModel):
    name: str
    phone_number: str
    role: RoleEnum = RoleEnum.CITIZEN

class UserCreate(UserBase):
    aadhaar_number: Optional[str] = None
    password: Optional[str] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    created_at: datetime

    class Config:
        from_attributes = True

# ── Nested citizen info for complaint responses ──
class CitizenInfo(BaseModel):
    id: int
    name: str
    phone_number: str

    class Config:
        from_attributes = True

class ComplaintBase(BaseModel):
    category: str
    description: str
    location: Optional[str] = None

class ComplaintCreate(ComplaintBase):
    aadhaar_number: str
    citizen_name: str
    citizen_phone: str
    state_id: Optional[int] = None
    district_id: Optional[int] = None
    block_id: Optional[int] = None
    panchayat_id: Optional[int] = None
    village_id: Optional[int] = None

class ActivityTimelineResponse(BaseModel):
    id: int
    action: str
    description: Optional[str] = None
    timestamp: datetime
    performed_by_id: Optional[int] = None

    class Config:
        from_attributes = True

class InternalNoteBase(BaseModel):
    note_text: str
    attachment_url: Optional[str] = None

class InternalNoteCreate(InternalNoteBase):
    pass

class InternalNoteResponse(InternalNoteBase):
    id: int
    complaint_id: int
    author_id: int
    timestamp: datetime

    class Config:
        from_attributes = True

class ComplaintResponse(ComplaintBase):
    id: int
    ticket_id: str
    status: TicketStatusEnum
    created_at: datetime
    citizen_id: int
    citizen: Optional[CitizenInfo] = None          # ← nested citizen name/phone for admin
    timeline: List[ActivityTimelineResponse] = []
    internal_notes: List[InternalNoteResponse] = []

    class Config:
        from_attributes = True

class DashboardMetrics(BaseModel):
    total_complaints: int
    pending_approvals: int
    sla_violations: int
    resolution_rate: float

# Regional Schemas
class StateResponse(BaseModel):
    id: int
    name: str
    code: str
    class Config: from_attributes = True

class DistrictResponse(BaseModel):
    id: int
    state_id: int
    name: str
    code: str
    class Config: from_attributes = True

class BlockResponse(BaseModel):
    id: int
    district_id: int
    name: str
    code: str
    class Config: from_attributes = True

class PanchayatResponse(BaseModel):
    id: int
    block_id: int
    name: str
    code: str
    class Config: from_attributes = True

class VillageResponse(BaseModel):
    id: int
    panchayat_id: int
    name: str
    code: str
    class Config: from_attributes = True


# --- Village Development / Projects ---
class DevelopmentProjectBase(BaseModel):
    title: str
    description: Optional[str] = None
    budget: Optional[int] = None
    start_date: Optional[datetime] = None
    end_date: Optional[datetime] = None
    status: Optional[str] = "PLANNED"
    percent_complete: Optional[int] = 0

class DevelopmentProjectCreate(DevelopmentProjectBase):
    pass

class DevelopmentProjectResponse(DevelopmentProjectBase):
    id: int
    village_id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


class VillageDevelopmentBase(BaseModel):
    population: Optional[int] = None
    households: Optional[int] = None
    schools: Optional[int] = None
    health_centers: Optional[int] = None
    water_points: Optional[int] = None
    electrified: Optional[bool] = False
    notes: Optional[str] = None

class VillageDevelopmentCreate(VillageDevelopmentBase):
    village_id: int

class VillageDevelopmentResponse(VillageDevelopmentBase):
    id: int
    village_id: int
    last_updated: Optional[datetime] = None
    projects: List[DevelopmentProjectResponse] = []

    class Config:
        from_attributes = True


# --- Announcements ---
class AnnouncementBase(BaseModel):
    title: str
    body: str
    target_state: Optional[int] = None
    target_district: Optional[int] = None
    target_block: Optional[int] = None
    target_panchayat: Optional[int] = None
    target_village: Optional[int] = None
    pinned: Optional[bool] = False
    publish_at: Optional[datetime] = None
    expire_at: Optional[datetime] = None
    attachments: Optional[List[str]] = []


class AnnouncementCreate(AnnouncementBase):
    pass


class AnnouncementResponse(AnnouncementBase):
    id: Optional[str] = None
    author_id: Optional[int] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- Feedback & Rating ---
class FeedbackBase(BaseModel):
    target_type: str  # e.g., 'village', 'project', 'scheme'
    target_id: str
    rating: int
    comment: Optional[str] = None
    citizen_name: Optional[str] = None
    citizen_phone: Optional[str] = None


class FeedbackCreate(FeedbackBase):
    pass


class FeedbackResponse(FeedbackBase):
    id: Optional[str] = None
    moderated: Optional[bool] = False
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- AI / Classifier ---
class AIClassifyRequest(BaseModel):
    text: str


class AIClassifyResponse(BaseModel):
    category: str
    confidence: float


# --- Scheme Information Portal ---
class SchemeBase(BaseModel):
    code: str
    title: str
    description: Optional[str] = None
    benefits: Optional[str] = None
    eligibility: Optional[str] = None
    contact: Optional[str] = None
    geo_scope: Optional[str] = None  # e.g., statewide/district/village


class SchemeCreate(SchemeBase):
    pass


class SchemeResponse(SchemeBase):
    id: Optional[str] = None
    created_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# --- Transparency / Audit ---
class AuditLogResponse(BaseModel):
    id: Optional[str] = None
    action: str
    entity_type: Optional[str] = None
    entity_id: Optional[str] = None
    performed_by: Optional[int] = None
    details: Optional[str] = None
    timestamp: Optional[datetime] = None

    class Config:
        from_attributes = True
