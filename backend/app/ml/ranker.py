import os
import joblib
import pandas as pd
import numpy as np
import logging

logger = logging.getLogger(__name__)

model_path = os.path.join(os.path.dirname(__file__), 'ranker_model.pkl')
_ranker_model = None

def get_model():
    global _ranker_model
    if _ranker_model is None and os.path.exists(model_path):
        try:
            _ranker_model = joblib.load(model_path)
        except Exception as e:
            logger.error(f"Failed loading ML ranker model: {e}")
    return _ranker_model

def rank_attractions(attractions: list[dict], user_interests: list[str] = None) -> list[dict]:
    """Uses the trained LightGBM ranker model to rank places based on user interest alignment & place features."""
    if not attractions:
        return attractions

    model = get_model()
    if model is None:
        return attractions

    user_interests_set = set([i.lower() for i in (user_interests or [])])

    features = []
    for att in attractions:
        name = att.get("name", "").lower()
        att_type = att.get("type", "").lower()
        
        # Calculate interest match score
        match = 0.5
        if user_interests_set:
            matches = sum(1 for interest in user_interests_set if interest in name or interest in att_type)
            match = min(1.0, (matches + 0.5) / len(user_interests_set))
            
        rating = att.get("rating", 4.0)
        cost = att.get("avg_cost", 0.0)
        cost_score = max(0.1, 1.0 - (cost / 100.0))
        # Derive popularity deterministically so results are stable per request
        popularity = min(95.0, max(30.0, rating * 18.0 + 5.0))

        features.append({
            'interest_match': match,
            'rating': rating,
            'cost_score': cost_score,
            'popularity': popularity
        })

    try:
        X = pd.DataFrame(features)
        # Predict class probabilities (higher class = higher relevance score)
        probs = model.predict_proba(X)
        
        # Score = weighted sum of class probabilities
        scores = [sum(prob[i] * i for i in range(len(prob))) for prob in probs]
        
        for i, att in enumerate(attractions):
            att["ml_score"] = round(float(scores[i]), 3)

        # Sort descending by ML score
        sorted_attractions = sorted(attractions, key=lambda x: x.get("ml_score", 0), reverse=True)
        return sorted_attractions
    except Exception as e:
        logger.error(f"ML ranking evaluation failed: {e}")
        return attractions
