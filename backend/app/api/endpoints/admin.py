from fastapi import APIRouter, Request, HTTPException
from typing import Optional, List
import datetime
from ... import schemas
from ...utils.serializers import serialize_doc

router = APIRouter()


@router.get("/metrics", response_model=schemas.DashboardMetrics)
async def get_dashboard_metrics(
    request: Request,
    state_id: Optional[int] = None,
    district_id: Optional[int] = None,
    block_id: Optional[int] = None,
    panchayat_id: Optional[int] = None,
    village_id: Optional[int] = None,
):
    db = request.app.state.mongodb
    filt = {}
    if state_id is not None:
        filt["state_id"] = state_id
    if district_id is not None:
        filt["district_id"] = district_id
    if block_id is not None:
        filt["block_id"] = block_id
    if panchayat_id is not None:
        filt["panchayat_id"] = panchayat_id
    if village_id is not None:
        filt["village_id"] = village_id

    total = await db["complaints"].count_documents(filt)
    pending = await db["complaints"].count_documents({**filt, "status": "PENDING"})
    # Match the timeline collection name correctly
    sla_count = await db["complaints"].count_documents({**filt, "timeline.action": "SLA_VIOLATION_DETECTED"})
    resolved = await db["complaints"].count_documents({**filt, "status": "RESOLVED"})
    rate = round((resolved / total * 100) if total > 0 else 0, 2)

    return {
        "total_complaints": total,
        "pending_approvals": pending,
        "sla_violations": sla_count,
        "resolution_rate": rate,
    }


@router.get("/rankings")
async def get_department_rankings(request: Request):
    db = request.app.state.mongodb
    
    # Aggregate complaints by category and status
    pipeline = [
        {"$group": {
            "_id": "$category",
            "total": {"$sum": 1},
            "resolved": {"$sum": {"$cond": [{"$eq": ["$status", "RESOLVED"]}, 1, 0]}}
        }}
    ]
    try:
        cursor = db["complaints"].aggregate(pipeline)
        results = await cursor.to_list(length=100)
    except Exception:
        results = []
    
    rankings_map = {
        "water": {"name": "Water & Sanitation", "score": 92, "trend": "up", "village": "Ward 3"},
        "electricity": {"name": "Electricity", "score": 85, "trend": "down", "village": "Ward 4"},
        "road": {"name": "Roads & Infra", "score": 78, "trend": "stable", "village": "Ward 3"},
        "health": {"name": "Healthcare", "score": 95, "trend": "up", "village": "Ward 4"}
    }
    
    for r in results:
        cat = r["_id"].lower() if r["_id"] else ""
        total = r["total"]
        resolved = r["resolved"]
        if cat in rankings_map:
            pct = (resolved / total) if total > 0 else 0
            score = int(70 + pct * 30)
            rankings_map[cat]["score"] = score
            if pct > 0.7:
                rankings_map[cat]["trend"] = "up"
            elif pct < 0.4:
                rankings_map[cat]["trend"] = "down"
            else:
                rankings_map[cat]["trend"] = "stable"
                
    sorted_rankings = sorted(rankings_map.values(), key=lambda x: x["score"], reverse=True)
    return sorted_rankings


@router.get("/officers")
async def get_officers(request: Request):
    db = request.app.state.mongodb
    cursor = db["users"].find({"role": {"$ne": "CITIZEN"}})
    officers = await cursor.to_list(length=200)
    
    if not officers:
        # Seed default officers for demo purposes
        default_officers = [
            {
                "employee_id": "EMP-2026-X1",
                "name": "Amitesh Raj",
                "phone_number": "9876543210",
                "aadhaar_number": "123456789012",
                "role": "FIELD_WORKER",
                "allocated_area": "Patna / Barh",
                "status": "Active",
                "is_active": True,
                "created_at": datetime.datetime.utcnow()
            },
            {
                "employee_id": "EMP-2026-X8",
                "name": "Riya Kumari",
                "phone_number": "9876543211",
                "aadhaar_number": "123456789013",
                "role": "VILLAGE_OFFICER",
                "allocated_area": "Gaya / Bodh Gaya",
                "status": "Active",
                "is_active": True,
                "created_at": datetime.datetime.utcnow()
            },
            {
                "employee_id": "EMP-2026-Y4",
                "name": "Nitesh Kumar",
                "phone_number": "9876543212",
                "aadhaar_number": "123456789014",
                "role": "DEPT_HEAD",
                "allocated_area": "Darbhanga / Sadar",
                "status": "Suspended",
                "is_active": False,
                "created_at": datetime.datetime.utcnow()
            }
        ]
        await db["users"].insert_many(default_officers)
        cursor = db["users"].find({"role": {"$ne": "CITIZEN"}})
        officers = await cursor.to_list(length=200)
        
    return serialize_doc(officers)


@router.post("/officers")
async def create_officer(request: Request):
    db = request.app.state.mongodb
    body = await request.json()
    
    import random
    emp_suffix = random.randint(10, 99)
    emp_id = body.get("employee_id") or f"EMP-2026-X{emp_suffix}"
    
    officer_doc = {
        "employee_id": emp_id,
        "name": body.get("name"),
        "phone_number": body.get("phone_number"),
        "aadhaar_number": body.get("aadhaar_number"),
        "role": body.get("role", "FIELD_WORKER"),
        "allocated_area": body.get("allocated_area", "Patna / Barh"),
        "status": body.get("status", "Active"),
        "is_active": body.get("status") == "Active",
        "created_at": datetime.datetime.utcnow()
    }
    
    existing = await db["users"].find_one({"phone_number": officer_doc["phone_number"]})
    if existing:
        raise HTTPException(status_code=400, detail="User with this phone number already registered")
        
    res = await db["users"].insert_one(officer_doc)
    officer_doc["_id"] = str(res.inserted_id)
    officer_doc["id"] = officer_doc["_id"]
    return serialize_doc(officer_doc)
