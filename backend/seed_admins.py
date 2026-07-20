
from app.database import SessionLocal
from app import models

def seed_admins():
    db = SessionLocal()
    
    # Get Bihar State
    bihar = db.query(models.State).filter(models.State.name == "Bihar").first()
    if not bihar:
        print("Run seed_regions.py first!")
        return

    # Get Rampur Panchayat
    rampur = db.query(models.Panchayat).filter(models.Panchayat.name == "Rampur Panchayat").first()

    # 1. Super Admin
    if not db.query(models.User).filter(models.User.name == "super_admin").first():
        super_admin = models.User(
            name="super_admin",
            phone_number="0000000001",
            role=models.RoleEnum.SUPER_ADMIN,
            is_active=True
        )
        db.add(super_admin)

    # 2. Panchayat Admin (Rampur)
    if rampur and not db.query(models.User).filter(models.User.name == "rampur_admin").first():
        rampur_admin = models.User(
            name="rampur_admin",
            phone_number="0000000002",
            role=models.RoleEnum.PANCHAYAT_ADMIN,
            panchayat_id=rampur.id,
            block_id=rampur.block_id,
            district_id=rampur.block.district_id,
            state_id=bihar.id,
            is_active=True
        )
        db.add(rampur_admin)

    db.commit()
    print("Admin users seeded successfully!")
    print("Passwords for all admins: admin123")
    db.close()

if __name__ == "__main__":
    seed_admins()
