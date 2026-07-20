import os
import asyncio
from dotenv import load_dotenv
load_dotenv()
from motor.motor_asyncio import AsyncIOMotorClient
from fastapi import Request

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
MONGO_DB_NAME = os.getenv("MONGO_DB", "digital_gramin")

_client: AsyncIOMotorClient | None = None

async def seed_mongo_data(db):
    try:
        # Seed village developments
        count_devs = await db["village_developments"].count_documents({})
        if count_devs == 0:
            import datetime
            now = datetime.datetime.utcnow()
            await db["village_developments"].insert_many([
                {
                    "village_id": 1, # Ward 3
                    "population": 3500,
                    "households": 720,
                    "schools": 3,
                    "health_centers": 1,
                    "water_points": 12,
                    "electrified": True,
                    "notes": "General health index has improved. Road construction under PMGSY is 80% complete.",
                    "created_at": now,
                    "last_updated": now
                },
                {
                    "village_id": 2, # Ward 4
                    "population": 2100,
                    "households": 450,
                    "schools": 1,
                    "health_centers": 0,
                    "water_points": 6,
                    "electrified": False,
                    "notes": "Requires attention for electricity grid connection and a primary healthcare unit.",
                    "created_at": now,
                    "last_updated": now
                }
            ])
            print("MongoDB village developments seeded successfully.")

        # Seed projects if empty
        count_projs = await db["development_projects"].count_documents({})
        if count_projs == 0:
            import datetime
            now = datetime.datetime.utcnow()
            await db["development_projects"].insert_many([
                {
                    "village_id": 1,
                    "title": "Ward 3 Primary School Wing Expansion",
                    "description": "Constructing 2 new classrooms and sanitation block for girls.",
                    "budget": 450000,
                    "start_date": now,
                    "end_date": None,
                    "status": "ONGOING",
                    "percent_complete": 65,
                    "created_at": now,
                    "updated_at": now
                },
                {
                    "village_id": 1,
                    "title": "Ward 3 Main Road Asphalt Paving",
                    "description": "Paving 1.5 km of link road connecting Ward 3 to the main highway.",
                    "budget": 1200000,
                    "start_date": now,
                    "end_date": None,
                    "status": "ONGOING",
                    "percent_complete": 40,
                    "created_at": now,
                    "updated_at": now
                },
                {
                    "village_id": 2,
                    "title": "Ward 4 Solar Microgrid Installation",
                    "description": "Setting up 10kW solar panels and community battery storage.",
                    "budget": 850000,
                    "start_date": now,
                    "end_date": None,
                    "status": "PLANNED",
                    "percent_complete": 10,
                    "created_at": now,
                    "updated_at": now
                }
            ])
            print("MongoDB development projects seeded successfully.")

        # Seed schemes if empty
        count_schemes = await db["schemes"].count_documents({})
        if count_schemes == 0:
            import datetime
            now = datetime.datetime.utcnow()
            await db["schemes"].insert_many([
                {
                    "code": "MKUY",
                    "title": "Mukhyamantri Kanya Utthan Yojana",
                    "description": "Financial assistance of Rs. 50,000 for girl students passing graduation.",
                    "benefits": "Rs 50,000 one-time grant directly transferred to bank account.",
                    "eligibility": "Girl child, resident of Bihar, unmarried at the time of passing senior secondary.",
                    "contact": "Block Development Officer (BDO) / CDPO",
                    "geo_scope": "Statewide",
                    "created_at": now
                },
                {
                    "code": "SaatNischay2",
                    "title": "Saat Nischay Part 2 - Har Ghar Nal Ka Jal",
                    "description": "Providing clean tap drinking water to every rural household in Bihar.",
                    "benefits": "Functional household tap connection (FHTC) with regular water supply.",
                    "eligibility": "All rural residents of Bihar without existing tap connections.",
                    "contact": "Panchayat Secretary / Ward Member",
                    "geo_scope": "Statewide",
                    "created_at": now
                }
            ])
            print("MongoDB schemes seeded successfully.")
    except Exception as e:
        print(f"Error seeding MongoDB data: {e}")

def init_mongo(app):
    """Initialize Motor client and attach DB to FastAPI app.state"""
    global _client
    if _client is None:
        _client = AsyncIOMotorClient(MONGO_URL)
    app.state.mongo_client = _client
    db = _client[MONGO_DB_NAME]
    app.state.mongodb = db
    
    # Schedule seeding in the event loop
    try:
        loop = asyncio.get_event_loop()
        if loop.is_running():
            loop.create_task(seed_mongo_data(db))
        else:
            loop.run_until_complete(seed_mongo_data(db))
    except Exception as e:
        print(f"Failed to schedule MongoDB seeder: {e}")

def close_mongo(app):
    global _client
    if getattr(app.state, "mongo_client", None):
        try:
            app.state.mongo_client.close()
        except Exception:
            pass

def get_mongo_db(request: Request):
    """Dependency: return Motor database instance from request.app.state"""
    return request.app.state.mongodb
