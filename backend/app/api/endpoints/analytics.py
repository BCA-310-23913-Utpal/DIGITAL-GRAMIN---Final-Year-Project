from fastapi import APIRouter, Request
from typing import Any, Dict
import datetime
from ...utils.serializers import serialize_doc

router = APIRouter()


@router.get("/overview")
async def analytics_overview(request: Request):
    db = request.app.state.mongodb
    now = datetime.datetime.utcnow()

    # Complaints metrics
    total_complaints = await db["complaints"].count_documents({})
    complaints_by_status_cursor = db["complaints"].aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ])
    complaints_by_status = await complaints_by_status_cursor.to_list(length=50)

    complaints_by_category_cursor = db["complaints"].aggregate([
        {"$group": {"_id": "$category", "count": {"$sum": 1}}},
        {"$sort": {"count": -1}},
        {"$limit": 10}
    ])
    complaints_by_category = await complaints_by_category_cursor.to_list(length=20)

    # Projects metrics
    projects_total = await db["development_projects"].count_documents({})
    projects_by_status_cursor = db["development_projects"].aggregate([
        {"$group": {"_id": "$status", "count": {"$sum": 1}}}
    ])
    projects_by_status = await projects_by_status_cursor.to_list(length=20)

    # Feedback summary
    feedback_summary_cursor = db["feedbacks"].aggregate([
        {"$match": {"moderated": {"$ne": True}}},
        {"$group": {"_id": None, "avgRating": {"$avg": "$rating"}, "count": {"$sum": 1}}}
    ])
    feedback_summary = await feedback_summary_cursor.to_list(length=1)
    feedback_summary = feedback_summary[0] if feedback_summary else {"avgRating": None, "count": 0}

    data: Dict[str, Any] = {
        "total_complaints": total_complaints,
        "complaints_by_status": complaints_by_status,
        "complaints_by_category": complaints_by_category,
        "projects_total": projects_total,
        "projects_by_status": projects_by_status,
        "feedback_summary": feedback_summary,
        "timestamp": now.isoformat()
    }

    return serialize_doc(data)
