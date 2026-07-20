from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import Response, StreamingResponse
from io import BytesIO
from reportlab.lib.pagesizes import A4, letter
from reportlab.pdfgen import canvas
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib import colors
import datetime
import csv
import io
from ...utils.serializers import serialize_doc
from ...database import SessionLocal
from ... import models
from fastapi.concurrency import run_in_threadpool
from .complaints import generate_complaint_pdf, populate_citizen_details

router = APIRouter()

async def get_complaint_dict_by_ticket(ticket_id: str, request: Request) -> dict:
    # 1. SQL check
    if SessionLocal is not None:
        db = SessionLocal()
        try:
            def _get_sql():
                complaint = db.query(models.Complaint).filter(models.Complaint.ticket_id == ticket_id).first()
                if complaint:
                    return {
                        "ticket_id": complaint.ticket_id,
                        "category": complaint.category,
                        "description": complaint.description,
                        "location": complaint.location,
                        "citizen_name": complaint.citizen.name if complaint.citizen else "Unknown",
                        "citizen_phone": complaint.citizen.phone_number if complaint.citizen else "N/A",
                        "aadhaar_number": complaint.citizen.aadhaar_number if complaint.citizen else "",
                        "status": complaint.status.value if hasattr(complaint.status, 'value') else str(complaint.status),
                        "created_at": complaint.created_at
                    }
                return None
            doc = await run_in_threadpool(_get_sql)
            if doc:
                return doc
        except Exception:
            pass
        finally:
            db.close()

    # 2. MongoDB fallback
    db = request.app.state.mongodb
    doc = await db["complaints"].find_one({"ticket_id": ticket_id})
    if doc:
        doc = await populate_citizen_details(db, doc)
        return {
            "ticket_id": doc.get("ticket_id"),
            "category": doc.get("category"),
            "description": doc.get("description"),
            "location": doc.get("location") or "Not Specified",
            "citizen_name": doc.get("citizen", {}).get("name") or doc.get("citizen_name") or "Unknown",
            "citizen_phone": doc.get("citizen", {}).get("phone_number") or doc.get("citizen_phone") or "N/A",
            "aadhaar_number": doc.get("citizen", {}).get("aadhaar_number") or doc.get("aadhaar_number") or "",
            "status": doc.get("status"),
            "created_at": doc.get("created_at")
        }
    return None

@router.get("/complaint/{ticket_id}")
async def complaint_pdf(ticket_id: str, request: Request):
    doc = await get_complaint_dict_by_ticket(ticket_id, request)
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")

    try:
        pdf_buffer = generate_complaint_pdf(doc)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate PDF: {str(e)}")

    return Response(
        content=pdf_buffer.getvalue(),
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=complaint_{ticket_id}.pdf"}
    )

@router.get("/village/{village_id}")
async def village_pdf(village_id: int, request: Request):
    db = request.app.state.mongodb
    dev = await db["village_developments"].find_one({"village_id": int(village_id)})
    
    village_name = f"Ward {village_id}" if village_id in (1, 2) else f"Village {village_id}"
    
    # Try fetching real village name from SQLite
    if SessionLocal is not None:
        sql_db = SessionLocal()
        try:
            def _get_vname():
                v_obj = sql_db.query(models.Village).filter(models.Village.id == village_id).first()
                return v_obj.name if v_obj else None
            vname = await run_in_threadpool(_get_vname)
            if vname:
                village_name = vname
        except Exception:
            pass
        finally:
            sql_db.close()

    if not dev:
        # Return fallback dev snapshot
        dev = {
            "village_id": village_id,
            "population": "Not Seeded",
            "households": "Not Seeded",
            "schools": "Not Seeded",
            "health_centers": "Not Seeded",
            "water_points": "Not Seeded",
            "electrified": False,
            "notes": "No development snapshot submitted yet.",
            "last_updated": datetime.datetime.utcnow()
        }

    projects = await db["development_projects"].find({"village_id": int(village_id)}).to_list(length=200)

    buffer = BytesIO()
    doc = SimpleDocTemplate(buffer, pagesize=letter, leftMargin=36, rightMargin=36, topMargin=36, bottomMargin=36)
    story = []

    styles = getSampleStyleSheet()
    gov_blue = colors.HexColor("#0f172a")
    border_color = colors.HexColor("#cbd5e1")

    title_style = ParagraphStyle(
        'GovTitle',
        parent=styles['Heading1'],
        fontName='Helvetica-Bold',
        fontSize=18,
        leading=22,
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

    body_style = ParagraphStyle(
        'BodyText',
        parent=styles['Normal'],
        fontName='Helvetica',
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#1e293b")
    )

    story.append(Paragraph("GOVERNMENT OF BIHAR", title_style))
    story.append(Paragraph(f"DEVELOPMENT TRACKER SYSTEM — {village_name.upper()}", subtitle_style))
    story.append(Spacer(1, 5))

    # Metrics table
    updated_str = dev.get('last_updated').strftime("%d-%b-%Y %I:%M %p") if isinstance(dev.get('last_updated'), datetime.datetime) else str(dev.get('last_updated'))
    
    snap_data = [
        [Paragraph("Population", label_style), Paragraph(str(dev.get('population')), value_style)],
        [Paragraph("Households", label_style), Paragraph(str(dev.get('households')), value_style)],
        [Paragraph("Schools Registered", label_style), Paragraph(str(dev.get('schools')), value_style)],
        [Paragraph("Health Centers", label_style), Paragraph(str(dev.get('health_centers')), value_style)],
        [Paragraph("Water Tap Points", label_style), Paragraph(str(dev.get('water_points')), value_style)],
        [Paragraph("Grid Electrified", label_style), Paragraph("Yes" if dev.get('electrified') else "No", value_style)],
        [Paragraph("Telemetry Telecast", label_style), Paragraph(updated_str, value_style)],
        [Paragraph("Operational Notes", label_style), Paragraph(dev.get('notes') or 'N/A', body_style)],
    ]
    
    snap_table = Table(snap_data, colWidths=[150, 390])
    snap_table.setStyle(TableStyle([
        ('GRID', (0,0), (-1,-1), 0.5, border_color),
        ('PADDING', (0,0), (-1,-1), 8),
        ('BACKGROUND', (0,0), (0,-1), colors.HexColor("#f8fafc")),
        ('VALIGN', (0,0), (-1,-1), 'TOP'),
    ]))
    
    story.append(Paragraph("VILLAGE TELEMETRY SNAPSHOT", section_heading))
    story.append(snap_table)
    story.append(Spacer(1, 15))

    # Projects
    story.append(Paragraph("ACTIVE WORK ORDERS", section_heading))
    if not projects:
        story.append(Paragraph("No active or commissioned work orders registered for this village node.", body_style))
    else:
        proj_data = [[
            Paragraph("Work Order Title", label_style),
            Paragraph("Budget", label_style),
            Paragraph("Status", label_style),
            Paragraph("Progress", label_style)
        ]]
        for p in projects:
            proj_data.append([
                Paragraph(f"<b>{p.get('title')}</b><br/>{p.get('description') or ''}", body_style),
                Paragraph(f"₹{p.get('budget', 0):,}", value_style),
                Paragraph(str(p.get('status')), value_style),
                Paragraph(f"{p.get('percent_complete', 0)}%", value_style),
            ])
        proj_table = Table(proj_data, colWidths=[240, 100, 100, 100])
        proj_table.setStyle(TableStyle([
            ('GRID', (0,0), (-1,-1), 0.5, border_color),
            ('PADDING', (0,0), (-1,-1), 6),
            ('BACKGROUND', (0,0), (-1,0), colors.HexColor("#f1f5f9")),
            ('VALIGN', (0,0), (-1,-1), 'TOP'),
        ]))
        story.append(proj_table)

    story.append(Spacer(1, 20))
    notice_style = ParagraphStyle(
        'NoticeText',
        parent=styles['Normal'],
        fontName='Helvetica-Oblique',
        fontSize=8,
        leading=10,
        textColor=colors.HexColor("#64748b"),
        alignment=1
    )
    story.append(Paragraph("This is an official telemetry report generated from the Gram Vikas Platform, Department of Panchayati Raj, Bihar.", notice_style))

    doc.build(story)
    buffer.seek(0)
    pdf = buffer.getvalue()
    buffer.close()

    return Response(
        content=pdf,
        media_type="application/pdf",
        headers={"Content-Disposition": f"attachment; filename=village_{village_id}.pdf"}
    )

@router.get("/download/excel")
async def download_excel(request: Request):
    # 1. Fetch complaints from MongoDB
    db = request.app.state.mongodb
    complaints = await db["complaints"].find({}).to_list(length=1000)

    # 2. If MongoDB doesn't have complaints or is empty, try SQLite as well
    if not complaints and SessionLocal is not None:
        sql_db = SessionLocal()
        try:
            def _get_all_comps():
                return sql_db.query(models.Complaint).all()
            sql_comps = await run_in_threadpool(_get_all_comps)
            complaints = [{
                "ticket_id": c.ticket_id,
                "category": c.category,
                "description": c.description,
                "location": c.location,
                "citizen_name": c.citizen.name if c.citizen else "Unknown",
                "citizen_phone": c.citizen.phone_number if c.citizen else "N/A",
                "status": c.status.value if hasattr(c.status, 'value') else str(c.status),
                "created_at": c.created_at
            } for c in sql_comps]
        except Exception:
            pass
        finally:
            sql_db.close()

    # Create CSV string
    str_io = io.StringIO()
    writer = csv.writer(str_io)
    
    # Write Header Row
    writer.writerow([
        "Tracking ID", "Department Category", "Description", 
        "Jurisdiction Node / Location", "Current Status", 
        "Petitioner Name", "Petitioner Mobile", "Registration Timestamp"
    ])
    
    for c in complaints:
        created_str = c.get("created_at").isoformat() if isinstance(c.get("created_at"), datetime.datetime) else str(c.get("created_at"))
        writer.writerow([
            c.get("ticket_id", ""),
            c.get("category", ""),
            c.get("description", ""),
            c.get("location", ""),
            c.get("status", ""),
            c.get("citizen_name", ""),
            c.get("citizen_phone", ""),
            created_str
        ])
        
    csv_bytes = str_io.getvalue().encode('utf-8')
    str_io.close()
    
    return Response(
        content=csv_bytes,
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=Gram_Vikas_Audit_Spreadsheet.csv"}
    )
