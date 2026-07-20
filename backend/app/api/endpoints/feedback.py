from fastapi import APIRouter, Request, HTTPException, Query
from typing import List, Optional
from bson import ObjectId
from pymongo import ReturnDocument
import datetime
from ...utils.serializers import serialize_doc
from ... import schemas

router = APIRouter()


@router.post("/", response_model=schemas.FeedbackResponse, status_code=201)
async def create_feedback(feedback: schemas.FeedbackCreate, request: Request):
    db = request.app.state.mongodb
    payload = feedback.dict()
    payload["moderated"] = False
    payload["created_at"] = datetime.datetime.utcnow()
    res = await db["feedbacks"].insert_one(payload)
    doc = await db["feedbacks"].find_one({"_id": res.inserted_id})
    return serialize_doc(doc)


@router.get("/", response_model=List[schemas.FeedbackResponse])
async def list_feedback(
    request: Request,
    target_type: Optional[str] = None,
    target_id: Optional[str] = None,
    skip: int = 0,
    limit: int = 100,
):
    db = request.app.state.mongodb
    filt: dict = {}
    if target_type:
        filt["target_type"] = target_type
    if target_id:
        filt["target_id"] = target_id
    cursor = db["feedbacks"].find(filt).sort("created_at", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)
    return serialize_doc(docs)


@router.get("/aggregate")
async def feedback_aggregate(request: Request, target_type: str, target_id: str):
    db = request.app.state.mongodb
    pipeline = [
        {"$match": {"target_type": target_type, "target_id": target_id, "moderated": {"$ne": True}}},
        {"$group": {"_id": None, "avgRating": {"$avg": "$rating"}, "count": {"$sum": 1}}}
    ]
    res = await db["feedbacks"].aggregate(pipeline).to_list(length=10)
    if not res:
        return {"avgRating": None, "count": 0}
    return res[0]


@router.patch("/{feedback_id}/moderate")
async def moderate_feedback(feedback_id: str, approved: bool, request: Request):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(feedback_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid feedback id")
    res = await db["feedbacks"].find_one_and_update({"_id": oid}, {"$set": {"moderated": not approved}}, return_document=ReturnDocument.AFTER)
    if not res:
        raise HTTPException(status_code=404, detail="Feedback not found")
    return serialize_doc(res)
