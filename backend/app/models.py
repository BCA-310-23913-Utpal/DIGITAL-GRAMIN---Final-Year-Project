from sqlalchemy import Column, Integer, String, Boolean, ForeignKey, DateTime, Enum, Text
from sqlalchemy.orm import relationship
import enum
import datetime
from .database import Base

class RoleEnum(enum.Enum):
    CITIZEN = "CITIZEN"
    FIELD_WORKER = "FIELD_WORKER"
    VILLAGE_OFFICER = "VILLAGE_OFFICER"
    DEPT_HEAD = "DEPT_HEAD"
    DISTRICT_ADMIN = "DISTRICT_ADMIN"
    SUPER_ADMIN = "SUPER_ADMIN"

class TicketStatusEnum(enum.Enum):
    PENDING = "PENDING"
    APPROVED = "APPROVED"
    WORK_ORDER_CREATED = "WORK_ORDER_CREATED"
    IN_PROGRESS = "IN_PROGRESS"
    RESOLVED = "RESOLVED"
    VERIFIED = "VERIFIED"
    REJECTED = "REJECTED"

class State(Base):
    __tablename__ = "states"
    id = Column(Integer, primary_key=True, index=True)
    code = Column(String(10), unique=True, index=True)
    name = Column(String(100), index=True)

class District(Base):
    __tablename__ = "districts"
    id = Column(Integer, primary_key=True, index=True)
    state_id = Column(Integer, ForeignKey("states.id"))
    code = Column(String(20), unique=True, index=True)
    name = Column(String(100), index=True)

class Block(Base):
    __tablename__ = "blocks"
    id = Column(Integer, primary_key=True, index=True)
    district_id = Column(Integer, ForeignKey("districts.id"))
    code = Column(String(30), unique=True, index=True)
    name = Column(String(100), index=True)

class Panchayat(Base):
    __tablename__ = "panchayats"
    id = Column(Integer, primary_key=True, index=True)
    block_id = Column(Integer, ForeignKey("blocks.id"))
    code = Column(String(40), unique=True, index=True)
    name = Column(String(100), index=True)

class Village(Base):
    __tablename__ = "villages"
    id = Column(Integer, primary_key=True, index=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"))
    code = Column(String(50), unique=True, index=True)
    name = Column(String(100), index=True)


# Village development snapshot / metrics
class VillageDevelopment(Base):
    __tablename__ = "village_developments"
    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), index=True)
    population = Column(Integer, nullable=True)
    households = Column(Integer, nullable=True)
    schools = Column(Integer, nullable=True)
    health_centers = Column(Integer, nullable=True)
    water_points = Column(Integer, nullable=True)
    electrified = Column(Boolean, default=False)
    notes = Column(Text, nullable=True)
    last_updated = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)


class ProjectStatusEnum(enum.Enum):
    PLANNED = "PLANNED"
    ONGOING = "ONGOING"
    COMPLETED = "COMPLETED"
    CANCELLED = "CANCELLED"


class DevelopmentProject(Base):
    __tablename__ = "development_projects"
    id = Column(Integer, primary_key=True, index=True)
    village_id = Column(Integer, ForeignKey("villages.id"), index=True)
    title = Column(String(200))
    description = Column(Text, nullable=True)
    budget = Column(Integer, nullable=True)
    start_date = Column(DateTime, nullable=True)
    end_date = Column(DateTime, nullable=True)
    status = Column(Enum(ProjectStatusEnum), default=ProjectStatusEnum.PLANNED)
    percent_complete = Column(Integer, default=0)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    # relationships are defined from the other side when needed

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    phone_number = Column(String, unique=True, index=True)
    aadhaar_number = Column(String, unique=True, index=True, nullable=True)
    hashed_password = Column(String, nullable=True) # Nullable because citizens don't login
    role = Column(Enum(RoleEnum), default=RoleEnum.CITIZEN)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    state_id = Column(Integer, ForeignKey("states.id"), nullable=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=True)
    block_id = Column(Integer, ForeignKey("blocks.id"), nullable=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), nullable=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=True)

class Complaint(Base):
    __tablename__ = "complaints"
    
    id = Column(Integer, primary_key=True, index=True)
    ticket_id = Column(String, unique=True, index=True)
    citizen_id = Column(Integer, ForeignKey("users.id"))
    category = Column(String, index=True)
    description = Column(Text)
    location = Column(String, nullable=True)          # ← NEW: stores complaint location
    status = Column(Enum(TicketStatusEnum), default=TicketStatusEnum.PENDING)
    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    
    state_id = Column(Integer, ForeignKey("states.id"), nullable=True)
    district_id = Column(Integer, ForeignKey("districts.id"), nullable=True)
    block_id = Column(Integer, ForeignKey("blocks.id"), nullable=True)
    panchayat_id = Column(Integer, ForeignKey("panchayats.id"), nullable=True)
    village_id = Column(Integer, ForeignKey("villages.id"), nullable=True)
    
    citizen = relationship("User", backref="complaints")
    timeline = relationship("ActivityTimeline", back_populates="complaint", order_by="ActivityTimeline.timestamp.asc()")
    internal_notes = relationship("InternalNote", back_populates="complaint", order_by="InternalNote.timestamp.asc()")

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    action = Column(String) # e.g. STATUS_CHANGED, COMPLAINT_CREATED
    entity_type = Column(String) # e.g. COMPLAINT, USER
    entity_id = Column(Integer)
    performed_by = Column(Integer, ForeignKey("users.id"))
    details = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)

class ActivityTimeline(Base):
    __tablename__ = "activity_timelines"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    action = Column(String)
    description = Column(String, nullable=True)
    performed_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    complaint = relationship("Complaint", back_populates="timeline")

class InternalNote(Base):
    __tablename__ = "internal_notes"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    author_id = Column(Integer, ForeignKey("users.id"))
    note_text = Column(String)
    attachment_url = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    complaint = relationship("Complaint", back_populates="internal_notes")

class ApprovalStatusEnum(enum.Enum):
    PENDING = 1
    APPROVED = 2
    REJECTED = 3

class ApprovalWorkflow(Base):
    __tablename__ = "approval_workflows"

    id = Column(Integer, primary_key=True, index=True)
    complaint_id = Column(Integer, ForeignKey("complaints.id"))
    step_name = Column(String)
    status = Column(Enum(ApprovalStatusEnum), default=ApprovalStatusEnum.PENDING)
    assigned_role = Column(Enum(RoleEnum))
    approved_by_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    comments = Column(String, nullable=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    user = relationship("User")
