from fastapi import APIRouter, HTTPException, Request
from ...database import SessionLocal
from ... import models, schemas
from fastapi.concurrency import run_in_threadpool

router = APIRouter()


@router.post("/login")
async def login(username: str, password: str, request: Request):
    """Authenticate a user. Works with SQL or Mongo depending on config."""
    # SQL path
    if SessionLocal is not None:
        db = SessionLocal()
        try:
            def _get_user():
                return db.query(models.User).filter(models.User.name == username).first()

            user = await run_in_threadpool(_get_user)
        finally:
            db.close()

        if not user:
            raise HTTPException(status_code=401, detail="User not found")

        if password != "admin123":
            raise HTTPException(status_code=401, detail="Invalid credentials")

        return {
            "access_token": f"fake-jwt-token-{user.id}",
            "token_type": "bearer",
            "user": {
                "id": user.id,
                "name": user.name,
                "role": user.role.value,
                "state_id": user.state_id,
                "district_id": user.district_id,
                "block_id": user.block_id,
                "panchayat_id": user.panchayat_id,
                "village_id": user.village_id
            }
        }

    # Mongo path
    db = request.app.state.mongodb
    user = await db["users"].find_one({"name": username})
    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    if password != "admin123":
        raise HTTPException(status_code=401, detail="Invalid credentials")

    return {
        "access_token": f"fake-jwt-token-{str(user.get('_id'))}",
        "token_type": "bearer",
        "user": {
            "id": str(user.get("_id")),
            "name": user.get("name"),
            "role": user.get("role"),
            "state_id": user.get("state_id"),
            "district_id": user.get("district_id"),
            "block_id": user.get("block_id"),
            "panchayat_id": user.get("panchayat_id"),
            "village_id": user.get("village_id")
        }
    }
