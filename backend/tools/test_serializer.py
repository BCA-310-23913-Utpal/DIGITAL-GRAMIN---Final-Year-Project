from bson import ObjectId
import sys
sys.path.insert(0, 'backend')
from app.utils.serializers import normalize_complaint

doc = {
    '_id': ObjectId('6a23c58d4937dd7d63e83e97'),
    'ticket_id': 'GV-TEST-1',
    'timeline': [
        {'action': 'Complaint Submitted', 'timestamp': None}
    ],
    'internal_notes': []
}

print(normalize_complaint(doc))
