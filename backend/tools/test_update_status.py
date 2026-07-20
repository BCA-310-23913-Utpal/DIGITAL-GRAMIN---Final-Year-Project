from pymongo import MongoClient, ReturnDocument
from bson import ObjectId
from datetime import datetime

client = MongoClient("mongodb://localhost:27017")
db = client["digital_gramin"]

oid = ObjectId("6a23bc3521ecb46bc38f7c57")
res = db['complaints'].find_one_and_update(
    {"_id": oid},
    {"$set": {"status": "RESOLVED"},
     "$push": {"timeline": {"action": "Status changed to RESOLVED", "description": "auto-test", "performed_by_id": 1, "timestamp": datetime.utcnow()}}},
    return_document=ReturnDocument.AFTER
)
print(res)
