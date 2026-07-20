
from app.database import SessionLocal
from app import models

def seed():
    db = SessionLocal()
    
    # Check if already seeded
    if db.query(models.State).count() > 0:
        print("Already seeded")
        return

    # Create State
    bihar = models.State(name="Bihar", code="BR")
    db.add(bihar)
    db.commit()
    db.refresh(bihar)

    # Create District
    patna = models.District(name="Patna", code="BR-PATNA", state_id=bihar.id)
    db.add(patna)
    db.commit()
    db.refresh(patna)

    # Create Block
    barh = models.Block(name="Barh", code="BR-PAT-BARH", district_id=patna.id)
    db.add(barh)
    db.commit()
    db.refresh(barh)

    # Create Panchayat
    rampur = models.Panchayat(name="Rampur Panchayat", code="BR-PAT-BARH-RAMPUR", block_id=barh.id)
    db.add(rampur)
    db.commit()
    db.refresh(rampur)

    # Create Villages/Wards
    ward3 = models.Village(name="Ward 3", code="BR-PAT-BARH-RAMPUR-W3", panchayat_id=rampur.id)
    ward4 = models.Village(name="Ward 4", code="BR-PAT-BARH-RAMPUR-W4", panchayat_id=rampur.id)
    db.add_all([ward3, ward4])
    
    db.commit()
    print("Seeding completed successfully!")
    db.close()

if __name__ == "__main__":
    seed()
