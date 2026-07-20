import re

KEYWORDS = {
    'water': ['water', 'tap', 'pipeline', 'drinking', 'well', 'borewell', 'tank'],
    'road': ['road', 'pav', 'asphalt', 'pothole', 'bridge', 'culvert'],
    'electricity': ['electric', 'power', 'light', 'electricity', 'meter', 'transformer'],
    'health': ['hospital', 'clinic', 'health', 'doctor', 'ambulance'],
    'education': ['school', 'education', 'teacher', 'class', 'student'],
    'sanitation': ['toilet', 'sanitation', 'sewer', 'drain', 'waste'],
    'agriculture': ['crop', 'farm', 'agriculture', 'irrigation', 'tractor'],
    'social': ['welfare', 'pension', 'scheme', 'ration', 'benefits']
}

ALL_KEYWORDS = {k: set(v) for k, v in KEYWORDS.items()}


def classify_text(text: str) -> tuple[str, float]:
    """Very small keyword-based classifier.
    Returns (category, confidence) where confidence is between 0 and 1.
    """
    if not text:
        return 'other', 0.0
    t = text.lower()
    scores = {}
    for cat, kws in ALL_KEYWORDS.items():
        count = 0
        for kw in kws:
            # simple token match
            if re.search(r"\b" + re.escape(kw) + r"\b", t):
                count += 1
        scores[cat] = count

    # pick best
    best_cat = max(scores.keys(), key=lambda k: scores[k])
    best_score = scores[best_cat]
    if best_score == 0:
        return 'other', 0.0
    # confidence - normalize by total matches
    total = sum(scores.values())
    confidence = best_score / total if total > 0 else 0.0
    return best_cat, float(confidence)
