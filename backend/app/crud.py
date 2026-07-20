from sqlalchemy.orm import Session
from . import models, schemas
import uuid
import datetime

def get_user_by_aadhaar(db: Session, aadhaar_number: str):
    return db.query(models.User).filter(models.User.aadhaar_number == aadhaar_number).first()

def get_user_by_phone(db: Session, phone: str):
    return db.query(models.User).filter(models.User.phone_number == phone).first()

def create_citizen_user(db: Session, name: str, phone: str, aadhaar_number: str):
    db_user = models.User(
        name=name,
        phone_number=phone,
        aadhaar_number=aadhaar_number,
        role=models.RoleEnum.CITIZEN
    )
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

def get_or_create_citizen(db: Session, name: str, phone: str, aadhaar_number: str):
    """
    Find existing citizen by Aadhaar. If not found, try by phone.
    If still not found, create a new citizen record.
    On Aadhaar conflict with a different phone, update name silently.
    """
    # Try by Aadhaar first
    user = get_user_by_aadhaar(db, aadhaar_number)
    if user:
        return user

    # Try by phone (Aadhaar might be new)
    user = get_user_by_phone(db, phone)
    if user:
        # Update aadhaar if not set
        if not user.aadhaar_number:
            user.aadhaar_number = aadhaar_number
            db.commit()
            db.refresh(user)
        return user

    # New citizen — create record
    return create_citizen_user(db, name, phone, aadhaar_number)

def create_complaint(db: Session, complaint: schemas.ComplaintCreate):
    # Get or create citizen record
    user = get_or_create_citizen(
        db,
        name=complaint.citizen_name,
        phone=complaint.citizen_phone,
        aadhaar_number=complaint.aadhaar_number
    )

    # Generate Ticket ID: GV-{CATEGORY_SHORT}-{YEAR}-{RANDOM_HEX}
    year = datetime.datetime.now().year
    cat_short = complaint.category[:3].upper()
    ticket_id = f"GV-{cat_short}-{year}-{str(uuid.uuid4().hex[:6]).upper()}"

    db_complaint = models.Complaint(
        ticket_id=ticket_id,
        category=complaint.category,
        description=complaint.description,
        location=complaint.location,
        citizen_id=user.id,
        status=models.TicketStatusEnum.PENDING,
        state_id=complaint.state_id,
        district_id=complaint.district_id,
        block_id=complaint.block_id,
        panchayat_id=complaint.panchayat_id,
        village_id=complaint.village_id
    )
    db.add(db_complaint)
    db.commit()
    db.refresh(db_complaint)

    # Add initial timeline entry
    timeline = models.ActivityTimeline(
        complaint_id=db_complaint.id,
        action="Complaint Submitted",
        description=f"Ticket created by {user.name}. Queued for officer review.",
        performed_by_id=user.id
    )
    db.add(timeline)
    db.commit()

    # Reload to get relationships populated (citizen, timeline)
    db.refresh(db_complaint)
    return db_complaint

def update_complaint_status(
    db: Session,
    complaint_id: int,
    new_status: models.TicketStatusEnum,
    performed_by: int,
    description: str = None
):
    db_complaint = db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()
    if not db_complaint:
        return None

    old_status = db_complaint.status
    db_complaint.status = new_status

    timeline = models.ActivityTimeline(
        complaint_id=complaint_id,
        action=f"Status changed to {new_status.value}",
        description=description or f"Moved from {old_status.value} to {new_status.value}.",
        performed_by_id=performed_by
    )
    db.add(timeline)
    db.commit()
    db.refresh(db_complaint)

    return db_complaint

def create_internal_note(
    db: Session,
    complaint_id: int,
    author_id: int,
    note_text: str,
    attachment_url: str = None
):
    db_note = models.InternalNote(
        complaint_id=complaint_id,
        author_id=author_id,
        note_text=note_text,
        attachment_url=attachment_url
    )
    db.add(db_note)

    timeline = models.ActivityTimeline(
        complaint_id=complaint_id,
        action="Internal Note Added",
        description="An officer added a new internal comment.",
        performed_by_id=author_id
    )
    db.add(timeline)
    db.commit()
    db.refresh(db_note)
    return db_note

def get_complaint_full(db: Session, complaint_id: int):
    return db.query(models.Complaint).filter(models.Complaint.id == complaint_id).first()

def get_complaints(db: Session, skip: int = 0, limit: int = 100):
    return (
        db.query(models.Complaint)
        .order_by(models.Complaint.created_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )

def get_complaint_by_ticket(db: Session, ticket_id: str):
    return db.query(models.Complaint).filter(models.Complaint.ticket_id == ticket_id).first()


# --- Village Development CRUD ---
def get_village_development_by_village(db: Session, village_id: int):
    return db.query(models.VillageDevelopment).filter(models.VillageDevelopment.village_id == village_id).first()

def list_village_developments(db: Session, skip: int = 0, limit: int = 100):
    return db.query(models.VillageDevelopment).offset(skip).limit(limit).all()

def create_or_update_village_development(db: Session, dev: schemas.VillageDevelopmentCreate):
    obj = db.query(models.VillageDevelopment).filter(models.VillageDevelopment.village_id == dev.village_id).first()
    if not obj:
        obj = models.VillageDevelopment(
            village_id=dev.village_id,
            population=dev.population,
            households=dev.households,
            schools=dev.schools,
            health_centers=dev.health_centers,
            water_points=dev.water_points,
            electrified=dev.electrified,
            notes=dev.notes
        )
        db.add(obj)
    else:
        # update fields
        obj.population = dev.population or obj.population
        obj.households = dev.households or obj.households
        obj.schools = dev.schools or obj.schools
        obj.health_centers = dev.health_centers or obj.health_centers
        obj.water_points = dev.water_points or obj.water_points
        obj.electrified = dev.electrified if dev.electrified is not None else obj.electrified
        obj.notes = dev.notes or obj.notes

    db.commit()
    db.refresh(obj)
    return obj


def create_development_project(db: Session, village_id: int, proj: schemas.DevelopmentProjectCreate):
    db_proj = models.DevelopmentProject(
        village_id=village_id,
        title=proj.title,
        description=proj.description,
        budget=proj.budget,
        start_date=proj.start_date,
        end_date=proj.end_date,
        status=getattr(models.ProjectStatusEnum, (proj.status or "PLANNED")) if proj.status else models.ProjectStatusEnum.PLANNED,
        percent_complete=proj.percent_complete or 0
    )
    db.add(db_proj)
    db.commit()
    db.refresh(db_proj)
    return db_proj


def list_development_projects(db: Session, village_id: int = None, skip: int = 0, limit: int = 200):
    q = db.query(models.DevelopmentProject)
    if village_id:
        q = q.filter(models.DevelopmentProject.village_id == village_id)
    return q.order_by(models.DevelopmentProject.created_at.desc()).offset(skip).limit(limit).all()
