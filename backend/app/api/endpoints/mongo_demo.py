from fastapi import APIRouter, Depends
from app.mongo import get_mongo_db
from ...utils.serializers import serialize_doc

router = APIRouter()


@router.post("/test")
async def create_test(doc: dict, db=Depends(get_mongo_db)):
    """Insert a test document into `demo` collection."""
    result = await db["demo"].insert_one(doc)
    return {"inserted_id": str(result.inserted_id)}


@router.get("/test")
async def list_test(db=Depends(get_mongo_db)):
    """Return up to 50 documents from `demo` collection."""
    docs = await db["demo"].find().to_list(length=50)
    return serialize_doc(docs)
