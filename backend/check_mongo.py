import os
import asyncio
from dotenv import load_dotenv
from motor.motor_asyncio import AsyncIOMotorClient

load_dotenv()

MONGO_URL = os.getenv("MONGO_URL", "mongodb://localhost:27017")
MONGO_DB = os.getenv("MONGO_DB", "digital_gramin")

async def main():
    try:
        client = AsyncIOMotorClient(MONGO_URL, serverSelectionTimeoutMS=5000)
        # server_info() raises if the server isn't reachable
        await client.server_info()
        db = client[MONGO_DB]
        cols = await db.list_collection_names()
        print(f"Connected to MongoDB at {MONGO_URL}, DB: {MONGO_DB}")
        print(f"Collections: {cols}")
    except Exception as e:
        print("Failed to connect to MongoDB:", e)
    finally:
        client.close()

if __name__ == "__main__":
    asyncio.run(main())
