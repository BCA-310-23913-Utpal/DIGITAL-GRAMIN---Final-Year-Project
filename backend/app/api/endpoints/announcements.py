from fastapi import APIRouter, Request, HTTPException
from typing import List, Optional
from bson import ObjectId
from pymongo import ReturnDocument
import datetime
from ...utils.serializers import serialize_doc
from ... import schemas

router = APIRouter()


@router.get("/", response_model=List[schemas.AnnouncementResponse])
async def list_announcements(
    request: Request,
    state_id: Optional[int] = None,
    district_id: Optional[int] = None,
    block_id: Optional[int] = None,
    panchayat_id: Optional[int] = None,
    village_id: Optional[int] = None,
    active_only: bool = True,
    skip: int = 0,
    limit: int = 100,
):
    db = request.app.state.mongodb
    now = datetime.datetime.utcnow()
    filt = {}
    if active_only:
        filt["$and"] = [
            {"$or": [{"publish_at": {"$lte": now}}, {"publish_at": None}, {"publish_at": {"$exists": False}}]},
            {"$or": [{"expire_at": {"$gte": now}}, {"expire_at": None}, {"expire_at": {"$exists": False}}]}
        ]

    cursor = db["announcements"].find(filt).sort("publish_at", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)

    # region filter in-application: keep docs where target matches or is empty
    def matches_region(doc: dict) -> bool:
        if state_id is not None:
            if doc.get("target_state") not in (None, state_id):
                return False
        if district_id is not None:
            if doc.get("target_district") not in (None, district_id):
                return False
        if block_id is not None:
            if doc.get("target_block") not in (None, block_id):
                return False
        if panchayat_id is not None:
            if doc.get("target_panchayat") not in (None, panchayat_id):
                return False
        if village_id is not None:
            if doc.get("target_village") not in (None, village_id):
                return False
        return True

    filtered = [d for d in docs if matches_region(d)]
    return serialize_doc(filtered)


@router.post("/", response_model=schemas.AnnouncementResponse, status_code=201)
async def create_announcement(ann: schemas.AnnouncementCreate, request: Request, author_id: Optional[int] = None):
    db = request.app.state.mongodb
    now = datetime.datetime.utcnow()
    payload = ann.dict()
    payload["author_id"] = author_id
    payload["created_at"] = now
    # ensure publish/expire are datetimes or None
    res = await db["announcements"].insert_one(payload)
    doc = await db["announcements"].find_one({"_id": res.inserted_id})
    return serialize_doc(doc)


@router.get("/{ann_id}", response_model=schemas.AnnouncementResponse)
async def get_announcement(ann_id: str, request: Request):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(ann_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid announcement id")
    doc = await db["announcements"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return serialize_doc(doc)


@router.patch("/{ann_id}", response_model=schemas.AnnouncementResponse)
async def update_announcement(ann_id: str, ann: schemas.AnnouncementCreate, request: Request, author_id: Optional[int] = None):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(ann_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid announcement id")
    payload = ann.dict()
    payload["author_id"] = author_id
    res = await db["announcements"].find_one_and_update({"_id": oid}, {"$set": payload}, return_document=ReturnDocument.AFTER)
    if not res:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return serialize_doc(res)


@router.delete("/{ann_id}", status_code=204)
async def delete_announcement(ann_id: str, request: Request):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(ann_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid announcement id")
    res = await db["announcements"].delete_one({"_id": oid})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Announcement not found")
    return {}
