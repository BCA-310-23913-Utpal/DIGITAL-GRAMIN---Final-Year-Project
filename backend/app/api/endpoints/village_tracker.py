from fastapi import APIRouter, Request, HTTPException, Query
from typing import List, Optional, Any
from bson import ObjectId
from pymongo import ReturnDocument
import datetime
from ...utils.serializers import serialize_doc
from ... import schemas

router = APIRouter()


@router.get("/", response_model=List[schemas.VillageDevelopmentResponse])
async def list_village_developments(request: Request, village_id: Optional[int] = None, skip: int = 0, limit: int = 200):
    """List village development snapshots. If `village_id` provided, returns a single-item list."""
    db = request.app.state.mongodb
    if village_id is not None:
        doc = await db["village_developments"].find_one({"village_id": int(village_id)})
        if not doc:
            raise HTTPException(status_code=404, detail="Village development record not found")
        projs = await db["development_projects"].find({"village_id": int(village_id)}).sort("created_at", -1).to_list(length=limit)
        doc["projects"] = projs
        return serialize_doc([doc])

    cursor = db["village_developments"].find({}).sort("last_updated", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)
    for d in docs:
        projs = await db["development_projects"].find({"village_id": int(d.get("village_id", 0))}).sort("created_at", -1).to_list(length=limit)
        d["projects"] = projs
    return serialize_doc(docs)


@router.post("/", response_model=schemas.VillageDevelopmentResponse, status_code=201)
async def create_or_update_village_development(dev: schemas.VillageDevelopmentCreate, request: Request):
    db = request.app.state.mongodb
    now = datetime.datetime.utcnow()
    village_id = int(dev.village_id)
    doc = await db["village_developments"].find_one({"village_id": village_id})
    payload = dev.dict()
    payload.pop("village_id", None)
    payload["last_updated"] = now
    if doc:
        res = await db["village_developments"].find_one_and_update({"_id": doc["_id"]}, {"$set": payload}, return_document=ReturnDocument.AFTER)
        rec = res
    else:
        payload["village_id"] = village_id
        payload["created_at"] = now
        res = await db["village_developments"].insert_one(payload)
        rec = await db["village_developments"].find_one({"_id": res.inserted_id})
    projs = await db["development_projects"].find({"village_id": village_id}).sort("created_at", -1).to_list(length=200)
    rec["projects"] = projs
    return serialize_doc(rec)


@router.get("/projects", response_model=List[schemas.DevelopmentProjectResponse])
async def list_projects(request: Request, village_id: Optional[int] = None, skip: int = 0, limit: int = 200):
    db = request.app.state.mongodb
    filt: dict[str, Any] = {}
    if village_id is not None:
        filt["village_id"] = int(village_id)
    cursor = db["development_projects"].find(filt).sort("created_at", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)
    return serialize_doc(docs)


@router.post("/{village_id}/projects", response_model=schemas.DevelopmentProjectResponse, status_code=201)
async def create_project(village_id: int, proj: schemas.DevelopmentProjectCreate, request: Request):
    db = request.app.state.mongodb
    payload = proj.dict()
    payload["village_id"] = int(village_id)
    payload["created_at"] = datetime.datetime.utcnow()
    payload["updated_at"] = payload["created_at"]
    res = await db["development_projects"].insert_one(payload)
    doc = await db["development_projects"].find_one({"_id": res.inserted_id})
    return serialize_doc(doc)


@router.get("/projects/{project_id}", response_model=schemas.DevelopmentProjectResponse)
async def get_project(project_id: str, request: Request):
    db = request.app.state.mongodb
    try:
        oid = ObjectId(project_id)
    except Exception:
        raise HTTPException(status_code=400, detail="Invalid project id")
    doc = await db["development_projects"].find_one({"_id": oid})
    if not doc:
        raise HTTPException(status_code=404, detail="Project not found")
    return serialize_doc(doc)
