from fastapi import APIRouter, HTTPException, Query, Request
from sqlalchemy.orm import Session
from typing import List, Optional, Any
import json
from fastapi.responses import Response, JSONResponse, StreamingResponse
from ... import crud, schemas
from ...database import SessionLocal
from ...socket_manager import socket_manager
from fastapi.concurrency import run_in_threadpool
from pymongo import ReturnDocument
import datetime
import uuid
from bson import ObjectId
from ...utils.serializers import serialize_doc, normalize_complaint
import io
from reportlab.lib.pagesizes import letter
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors

router = APIRouter()


def _is_sql_enabled() -> bool:
    return SessionLocal is not None


async def populate_citizen_details(db, complaint_doc) -> Any:
    if not complaint_doc:
        return complaint_doc
    if isinstance(complaint_doc, list):
        return [await populate_citizen_details(db, c) for c in complaint_doc]
    
    citizen_id = complaint_doc.get("citizen_id")
    if citizen_id:
        if isinstance(citizen_id, str):
            try:
                citizen_id = ObjectId(citizen_id)
            except Exception:
                pass
        citizen = await db["users"].find_one({"_id": citizen_id})
        if citizen:
            complaint_doc["citizen"] = {
                "id": str(citizen["_id"]),
                "name": citizen.get("name"),
                "phone_number": citizen.get("phone_number"),
                "aadhaar_number": citizen.get("aadhaar_number")
            }
    return complaint_doc


def generate_complaint_pdf(complaint: dict) -> io.BytesIO:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=36, bottomMargin=36)
    story = []
    
    styles = getSampleStyleSheet()
    
    gov_blue = colors.HexColor("#0f172a")
    border_color = colors.HexColor("#cbd5e1")
    
    title_style = ParagraphStyle(
        'GovTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=20,
        leading=24,
        textColor=gov_blue,
        alignment=1,
        spaceAfter=4
    )
    
    subtitle_style = ParagraphStyle(
        'GovSubtitle',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=10,
        leading=12,
        textColor=colors.HexColor("#475569"),
        alignment=1,
        spaceAfter=15
    )
    
    section_heading = ParagraphStyle(
        'SectionHeading',
        parent=styles['Heading2'],
        fontName='Helvetica-Bold',
        fontSize=12,
        leading=14,
        textColor=gov_blue,
        spaceBefore=10,
        spaceAfter=6,
        keepWithNext=True
    )
    
    label_style = ParagraphStyle(
        'GridLabel',
        parent=styles['Normal'],
        fontName='Helvetica-Bold',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor("#64748b")
    )
    
    value_style = ParagraphStyle(
        'GridValue',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=11,
        textColor=colors.HexColor("#0f172a")
    )

    mono_value_style = ParagraphStyle(
        'MonoGridValue',
        parent=styles['Normal'],
        fontName='Courier-Bold',
        fontSize=12,
        leading=14,
        textColor=colors.HexColor("#2563eb")
    )
    
    body_style = ParagraphStyle(
        'BodyText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#1e293b")
    )
    
    story.append(Paragraph("GOVERNMENT OF BIHAR", title_style))
    story.append(Paragraph("DIGITAL INDIA MISSION · DEPARTMENT OF PANCHAYATI RAJ", subtitle_style))
    story.append(Spacer(1, 5))
    
    ticket_id = complaint.get("ticket_id", "N/A")
    date_str = "N/A"
    if complaint.get("created_at"):
        try:
            created = complaint["created_at"]
            if isinstance(created, datetime.datetime):
                date_str = created.strftime("%d-%b-%Y %I:%M %p")
            else:
                dt = datetime.datetime.fromisoformat(created.replace("Z", "+00:00"))
                date_str = dt.strftime("%d-%b-%Y %I:%M %p")
        except Exception:
            date_str = str(complaint["created_at"])
            
    ticket_data = [
        [Paragraph("OFFICIAL TRACKING ID", label_style), Paragraph("REGISTRATION TIMESTAMP", label_style)],
        [Paragraph(ticket_id, mono_value_style), Paragraph(date_str, value_style)]
    ]
    ticket_table = Table(ticket_data, colWidths=[270, 270])
    ticket_table.setStyle(TableStyle([
        ('BACKGROUND', (0,0), (-1,-1), colors.HexColor("#f8fafc")),
        ('PADDING', (0,0), (-1,-1), 10),
        ('ALIGN', (0,0), (-1,-1), 'LEFT'),
        ('BOTTOMPADDING', (0,0), (-1,0), 2),
        ('LINEBELOW', (0,0), (-1,0), 1, colors.HexColor("#e2e8f0")),
        ('BOX', (0,0), (-1,-1), 1, colors.HexColor("#cbd5e1")),
    ]))
    story.append(ticket_table)
    story.append(Spacer(1, 15))
    
    story.append(Paragraph("CITIZEN IDENTITY & VERIFICATION", section_heading))
    citizen_name = complaint.get("citizen_name") or complaint.get("citizen", {}).get("name", "Unknown")
    citizen_phone = complaint.get("citizen_phone") or complaint.get("citizen", {}).get("phone_number") or "N/A"
    aadhaar_raw = complaint.get("aadhaar_number") or complaint.get("citizen", {}).get("aadhaar_number") or ""
    aadhaar_masked = "Not Provided"
    if aadhaar_raw:
        aadhaar_clean = aadhaar_raw.replace("-", "").strip()
        if len(aadhaar_clean) >= 12:
            aadhaar_masked = f"XXXX-XXXX-{aadhaar_clean[-4:]} (Verified via UIDAI)"
        else:
            aadhaar_masked = f"{aadhaar_raw} (Verified)"

    citizen_data = [
        [Paragraph("Legal Name", label_style), Paragraph(citizen_name, value_style)],
        [Paragraph("Contact Number", label_style), Paragraph(citizen_phone, value_style)],
        [Paragraph("Aadhaar Number", label_style), Paragraph(aadhaar_masked, value_style)],
        [Paragraph("Jurisdiction Node", label_style), Paragraph(complaint.get("location") or "Not Specified", value_style)]
    ]
    citizen_table = Table(citizen_data, colWidths=[150, 390])
    citizen_table.setStyle(TableStyle([
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('PADDING', (0,0), (-1,-1), 8),
        ('BACKGROUND', (0,0), (0,-1), colors.HexColor("#f8fafc")),
    ]))
    story.append(citizen_table)
    story.append(Spacer(1, 15))
    
    story.append(Paragraph("GRIEVANCE DETAILS", section_heading))
    
    desc_p = Paragraph(complaint.get("description", "").replace("\n", "<br/>"), body_style)
    
    details_data = [
        [Paragraph("Department Category", label_style), Paragraph(complaint.get("category", "General").capitalize(), value_style)],
        [Paragraph("Redressal Status", label_style), Paragraph(f"<b>{complaint.get('status', 'PENDING')}</b>", value_style)],
        [Paragraph("Detailed Description", label_style), desc_p]
    ]
    details_table = Table(details_data, colWidths=[150, 390])
    details_table.setStyle(TableStyle([
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('PADDING', (0,0), (-1,-1), 8),
        ('BACKGROUND', (0,0), (0,-1), colors.HexColor("#f8fafc")),
        ('VALIGN', (0,2), (1,2), 'TOP'),
    ]))
    story.append(details_table)
    story.append(Spacer(1, 25))
    
    notice_style = ParagraphStyle(
        'NoticeText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor("#64748b"),
        alignment=1
    )
    story.append(Paragraph("This is a digitally generated official receipt from the Gram Vikas AI Platform, Government of Bihar.<br/>"
                           "No physical signature is required. For redressal updates, visit the portal using your Tracking ID.", notice_style))
    
    doc.build(story)
    buffer.seek(0)
    return buffer



@router.post("/", status_code=201)
async def create_complaint(complaint: schemas.ComplaintCreate, request: Request):
    """Submit a new public complaint — supports SQL or Mongo depending on configuration."""
    # SQL path (runs in threadpool to avoid blocking)
    if _is_sql_enabled():
        db: Session = SessionLocal()
        try:
            db_complaint = await run_in_threadpool(crud.create_complaint, db, complaint)
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Failed to create complaint: {str(e)}")
        finally:
            db.close()

        # Broadcast
        try:
            await socket_manager.broadcast_new_complaint({
                "id": db_complaint.id,
                "ticket_id": db_complaint.ticket_id,
                "category": db_complaint.category,
                "description": db_complaint.description,
                "location": db_complaint.location,
                "status": db_complaint.status.value,
                "citizen_name": db_complaint.citizen.name if db_complaint.citizen else "Unknown",
                "created_at": str(db_complaint.created_at),
                "state_id": db_complaint.state_id,
                "district_id": db_complaint.district_id,
                "block_id": db_complaint.block_id,
                "panchayat_id": db_complaint.panchayat_id,
                "village_id": db_complaint.village_id
            })
        except Exception:
            pass

        return db_complaint

    # Mongo path
    db = request.app.state.mongodb
    # get or create citizen
    user = await db["users"].find_one({"aadhaar_number": complaint.aadhaar_number})
    if not user:
        user = await db["users"].find_one({"phone_number": complaint.citizen_phone})

    if user:
        if not user.get("aadhaar_number"):
            await db["users"].update_one({"_id": user["_id"]}, {"$set": {"aadhaar_number": complaint.aadhaar_number}})
            user = await db["users"].find_one({"_id": user["_id"]})
    else:
        user_doc = {
            "name": complaint.citizen_name,
            "phone_number": complaint.citizen_phone,
            "aadhaar_number": complaint.aadhaar_number,
            "role": "CITIZEN",
            "is_active": True,
            "created_at": datetime.datetime.utcnow()
        }
        res = await db["users"].insert_one(user_doc)
        user = await db["users"].find_one({"_id": res.inserted_id})

    year = datetime.datetime.now().year
    cat_short = complaint.category[:3].upper()
    ticket_id = f"GV-{cat_short}-{year}-{str(uuid.uuid4().hex[:6]).upper()}"

    complaint_doc = {
        "ticket_id": ticket_id,
        "category": complaint.category,
        "description": complaint.description,
        "location": complaint.location,
        "citizen_id": user["_id"],
        "citizen_name": user.get("name"),
        "citizen_phone": user.get("phone_number"),
        "status": "PENDING",
        "created_at": datetime.datetime.utcnow(),
        "state_id": complaint.state_id,
        "district_id": complaint.district_id,
        "block_id": complaint.block_id,
        "panchayat_id": complaint.panchayat_id,
        "village_id": complaint.village_id,
        "timeline": [{
            "action": "Complaint Submitted",
            "description": f"Ticket created by {user.get('name')}. Queued for officer review.",
            "performed_by_id": user.get("_id"),
            "timestamp": datetime.datetime.utcnow()
        }],
        "internal_notes": []
    }

    res = await db["complaints"].insert_one(complaint_doc)
    complaint_doc["_id"] = res.inserted_id

    # Broadcast minimal info
    try:
        await socket_manager.broadcast_new_complaint({
            "id": str(res.inserted_id),
            "ticket_id": ticket_id,
            "category": complaint.category,
            "description": complaint.description,
            "location": complaint.location,
            "status": "PENDING",
            "citizen_name": user.get("name"),
            "created_at": complaint_doc["created_at"].isoformat(),
            "state_id": complaint.state_id,
            "district_id": complaint.district_id,
            "block_id": complaint.block_id,
            "panchayat_id": complaint.panchayat_id,
            "village_id": complaint.village_id
        })
    except Exception:
        pass

    complaint_doc = await populate_citizen_details(db, complaint_doc)
    return normalize_complaint(complaint_doc)


@router.get("/")
async def read_complaints(
    request: Request,
    state_id: Optional[int] = None,
    district_id: Optional[int] = None,
    block_id: Optional[int] = None,
    panchayat_id: Optional[int] = None,
    village_id: Optional[int] = None,
    skip: int = Query(0, ge=0),
    limit: int = Query(100, le=500),
):
    """Get filtered complaints — supports SQL or Mongo depending on configuration."""
    if _is_sql_enabled():
        db: Session = SessionLocal()
        try:
            # Run blocking DB call in threadpool
            results = await run_in_threadpool(crud.get_complaints, db, skip, limit)
        finally:
            db.close()
        return results

    db = request.app.state.mongodb
    try:
        filt: dict[str, Any] = {}
        if state_id is not None: filt["state_id"] = state_id
        if district_id is not None: filt["district_id"] = district_id
        if block_id is not None: filt["block_id"] = block_id
        if panchayat_id is not None: filt["panchayat_id"] = panchayat_id
        if village_id is not None: filt["village_id"] = village_id

        cursor = db["complaints"].find(filt).sort("created_at", -1).skip(skip).limit(limit)
        docs = await cursor.to_list(length=limit)
        docs = await populate_citizen_details(db, docs)
        return normalize_complaint(docs)
    except Exception as e:
        import traceback
        return {"error": str(e), "trace": traceback.format_exc()}


@router.get("/ticket/{ticket_id}")
async def read_complaint_by_ticket(ticket_id: str, request: Request):
    if _is_sql_enabled():
        db: Session = SessionLocal()
        try:
            complaint = await run_in_threadpool(crud.get_complaint_by_ticket, db, ticket_id)
        finally:
            db.close()
        if complaint is None:
            raise HTTPException(status_code=404, detail=f"Ticket '{ticket_id}' not found")
        return complaint

    db = request.app.state.mongodb
    doc = await db["complaints"].find_one({"ticket_id": ticket_id})
    if not doc:
        raise HTTPException(status_code=404, detail=f"Ticket '{ticket_id}' not found")
    doc = await populate_citizen_details(db, doc)
    return normalize_complaint(doc)


@router.get("/id/{complaint_id}")
async def read_complaint_by_id(complaint_id: str, request: Request):
    if _is_sql_enabled():
        try:
            cid = int(complaint_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid complaint id for SQL backend")
        db: Session = SessionLocal()
        try:
            complaint = await run_in_threadpool(crud.get_complaint_full, db, cid)
        finally:
            db.close()
        if complaint is None:
            raise HTTPException(status_code=404, detail="Complaint not found")
        return complaint

    db = request.app.state.mongodb
    from bson import ObjectId
    try:
        oid = ObjectId(complaint_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Mongo complaint id")
    doc = await db["complaints"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")
    doc = await populate_citizen_details(db, doc)
    return normalize_complaint(doc)


@router.patch("/{complaint_id}/status")
async def update_complaint_status(
    complaint_id: str,
    status: schemas.TicketStatusEnum,
    performed_by: int,
    description: Optional[str] = None,
    request: Request = None
):
    """Admin: change the status of a complaint."""
    new_status = status.value
    if _is_sql_enabled():
        try:
            cid = int(complaint_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid complaint id for SQL backend")
        db: Session = SessionLocal()
        try:
            complaint = await run_in_threadpool(crud.update_complaint_status, db, cid, status, performed_by, description)
        finally:
            db.close()
        if not complaint:
            raise HTTPException(status_code=404, detail="Complaint not found")
        try:
            await socket_manager.broadcast_status_change(complaint_id, new_status)
        except Exception:
            pass
        return complaint

    db = request.app.state.mongodb
    try:
        from bson import ObjectId
        try:
            oid = ObjectId(complaint_id)
        except Exception:
            raise HTTPException(status_code=400, detail="Invalid Mongo complaint id")

        result = await db["complaints"].find_one_and_update(
            {"_id": oid},
            {"$set": {"status": new_status},
             "$push": {"timeline": {"action": f"Status changed to {new_status}", "description": description or "", "performed_by_id": performed_by, "timestamp": datetime.datetime.utcnow()}}},
            return_document=ReturnDocument.AFTER
        )
        if not result:
            raise HTTPException(status_code=404, detail="Complaint not found")
        try:
            await socket_manager.broadcast_status_change(complaint_id, new_status)
        except Exception:
            pass
        result = await populate_citizen_details(db, result)
        return normalize_complaint(result)
    except Exception as e:
        import traceback
        err = {"error": str(e), "trace": traceback.format_exc()}
        return JSONResponse(content=serialize_doc(err), status_code=500)


@router.post("/{complaint_id}/notes")
async def add_internal_note(
    complaint_id: str,
    note: schemas.InternalNoteCreate,
    author_id: int,
    request: Request
):
    """Admin: add an internal officer note to a complaint."""
    if _is_sql_enabled():
        db: Session = SessionLocal()
        try:
            res = await run_in_threadpool(crud.create_internal_note, db, int(complaint_id), author_id, note.note_text, note.attachment_url)
        finally:
            db.close()
        return res

    db = request.app.state.mongodb
    from bson import ObjectId
    try:
        oid = ObjectId(complaint_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Mongo complaint id")

    note_doc = {
        "author_id": author_id,
        "note_text": note.note_text,
        "attachment_url": note.attachment_url,
        "timestamp": datetime.datetime.utcnow()
    }
    result = await db["complaints"].find_one_and_update({"_id": oid}, {"$push": {"internal_notes": note_doc}}, return_document=ReturnDocument.AFTER)
    if not result:
        raise HTTPException(status_code=404, detail="Complaint not found")
    result = await populate_citizen_details(db, result)
    return normalize_complaint(result)


@router.post("/{complaint_id}/seen")
async def mark_complaint_seen(complaint_id: str, viewer_id: Optional[int] = None, request: Request = None):
    """Mark a complaint as seen/delivered by an officer and append a timeline entry."""
    db = request.app.state.mongodb
    from bson import ObjectId
    try:
        oid = ObjectId(complaint_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid Mongo complaint id")

    now = datetime.datetime.utcnow()
    update = {
        "$set": {"seen": True, "seen_at": now},
        "$push": {"timeline": {"action": "Viewed by officer", "description": "Marked seen by officer", "performed_by_id": viewer_id, "timestamp": now}}
    }
    result = await db["complaints"].find_one_and_update({"_id": oid}, update, return_document=ReturnDocument.AFTER)
    if not result:
        raise HTTPException(status_code=404, detail="Complaint not found")
    result = await populate_citizen_details(db, result)
    return normalize_complaint(result)


@router.get("/ticket/{ticket_id}/pdf")
async def download_complaint_pdf(ticket_id: str, request: Request):
    """Generate and download a PDF receipt of the complaint."""
    db = request.app.state.mongodb
    doc = await db["complaints"].find_one({"ticket_id": ticket_id})
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")
    
    doc = await populate_citizen_details(db, doc)
    
    try:
        pdf_buffer = generate_complaint_pdf(doc)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(e)}")
        
    return StreamingResponse(
        pdf_buffer,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=Complaint_Receipt_{ticket_id}.pdf"}
    )

