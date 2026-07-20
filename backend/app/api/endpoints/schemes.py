from fastapi import APIRouter, Request, HTTPException, Query
from typing import List, Optional
from bson import ObjectId
from pymongo import ReturnDocument
import datetime
from ...utils.serializers import serialize_doc
from ... import schemas

router = APIRouter()


@router.get("/", response_model=List[schemas.SchemeResponse])
async def list_schemes(request: Request, q: Optional[str] = None, skip: int = 0, limit: int = 100):
    db = request.app.state.mongodb
    filt = {}
    if q:
        filt = {"$or": [{"title": {"$regex": q, "$options": "i"}}, {"description": {"$regex": q, "$options": "i"}}]}
    cursor = db["schemes"].find(filt).sort("created_at", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)
    return serialize_doc(docs)


@router.post("/", response_model=schemas.SchemeResponse, status_code=201)
async def create_scheme(scheme: schemas.SchemeCreate, request: Request):
    db = request.app.state.mongodb
    payload = scheme.dict()
    payload["created_at"] = datetime.datetime.utcnow()
    res = await db["schemes"].insert_one(payload)
    doc = await db["schemes"].find_one({"_id": res.inserted_id})
    return serialize_doc(doc)


@router.get("/{scheme_id}", response_model=schemas.SchemeResponse)
async def get_scheme(scheme_id: str, request: Request):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(scheme_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid scheme id")
    doc = await db["schemes"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Scheme not found")
    return serialize_doc(doc)
