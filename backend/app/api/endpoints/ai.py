from fastapi import APIRouter, Request
from ...ai.simple_classifier import classify_text
from ... import schemas

router = APIRouter()


@router.post("/classify", response_model=schemas.AIClassifyResponse)
async def classify(request: Request, payload: schemas.AIClassifyRequest):
    cat, conf = classify_text(payload.text)
    return {"category": cat, "confidence": conf}
