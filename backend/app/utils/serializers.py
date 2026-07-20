import datetime
import decimal
from typing import Any
from bson import ObjectId


def serialize_doc(obj: Any) -> Any:
    """Recursively convert Mongo/Python types to JSON-serializable forms.

    - ObjectId -> str
    - datetime -> ISO string
    - bytes -> decoded string (fallback to str)
    - decimal.Decimal -> float
    - dict/list/tuple -> recursively serialize contents
    """
    if obj is None:
        return None
    if isinstance(obj, ObjectId):
        return str(obj)
    if isinstance(obj, datetime.datetime):
        # Preserve timezone info if present
        try:
            return obj.isoformat()
        except Exception:
            return str(obj)
    if isinstance(obj, bytes):
        try:
            return obj.decode()
        except Exception:
            return str(obj)
    if isinstance(obj, decimal.Decimal):
        try:
            return float(obj)
        except Exception:
            return str(obj)
    if isinstance(obj, dict):
        return {k: serialize_doc(v) for k, v in obj.items()}
    if isinstance(obj, list):
        return [serialize_doc(v) for v in obj]
    if isinstance(obj, tuple):
        return [serialize_doc(v) for v in obj]
    # fallback - basic JSON types (str, int, float, bool) will pass through
    return obj


def normalize_complaint(obj: Any) -> Any:
    """Post-process serialized complaint(s) to add `id` aliases and per-item ids for timeline/internal_notes.

    - Top-level `id` mirrors `_id` when present.
    - Each timeline/internal_note entry gets an `id` (1-based index) if missing.
    """
    if obj is None:
        return obj
    if isinstance(obj, list):
        return [normalize_complaint(o) for o in obj]
    if isinstance(obj, dict):
        doc = serialize_doc(obj)
        # add top-level id alias
        if doc.get("_id") and not doc.get("id"):
            doc["id"] = doc.get("_id")

        # timeline
        if isinstance(doc.get("timeline"), list):
            for i, t in enumerate(doc["timeline"]):
                if isinstance(t, dict) and not t.get("id"):
                    t["id"] = i + 1

        # internal notes
        if isinstance(doc.get("internal_notes"), list):
            for i, n in enumerate(doc["internal_notes"]):
                if isinstance(n, dict) and not n.get("id"):
                    n["id"] = i + 1

        return doc
    return obj
