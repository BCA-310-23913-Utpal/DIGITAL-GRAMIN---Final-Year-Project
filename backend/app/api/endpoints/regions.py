
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from ...database import SessionLocal
from ... import models, schemas

router = APIRouter()

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

@router.get("/states", response_model=List[schemas.StateResponse])
def get_states(db: Session = Depends(get_db)):
    return db.query(models.State).all()

@router.get("/districts", response_model=List[schemas.DistrictResponse])
def get_districts(state_id: int, db: Session = Depends(get_db)):
    return db.query(models.District).filter(models.District.state_id == state_id).all()

@router.get("/blocks", response_model=List[schemas.BlockResponse])
def get_blocks(district_id: int, db: Session = Depends(get_db)):
    return db.query(models.Block).filter(models.Block.district_id == district_id).all()

@router.get("/panchayats", response_model=List[schemas.PanchayatResponse])
def get_panchayats(block_id: int, db: Session = Depends(get_db)):
    return db.query(models.Panchayat).filter(models.Panchayat.block_id == block_id).all()

@router.get("/villages", response_model=List[schemas.VillageResponse])
def get_villages(panchayat_id: int, db: Session = Depends(get_db)):
    return db.query(models.Village).filter(models.Village.panchayat_id == panchayat_id).all()
