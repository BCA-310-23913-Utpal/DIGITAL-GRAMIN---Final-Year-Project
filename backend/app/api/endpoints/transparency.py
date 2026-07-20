from fastapi import APIRouter, Request, Query
from typing import List, Optional
from ...utils.serializers import serialize_doc

router = APIRouter()


@router.get("/", response_model=List)
async def list_audit_logs(request: Request, action: Optional[str] = None, entity_type: Optional[str] = None, skip: int = 0, limit: int = 200):
    db = request.app.state.mongodb
    filt = {}
    if action:
        filt["action"] = action
    if entity_type:
        filt["entity_type"] = entity_type
    cursor = db["audit_logs"].find(filt).sort("timestamp", -1).skip(skip).limit(limit)
    docs = await cursor.to_list(length=limit)
    return serialize_doc(docs)
