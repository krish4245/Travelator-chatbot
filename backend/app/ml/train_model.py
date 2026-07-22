import numpy as np
import pandas as pd
import lightgbm as lgb
import joblib
import os

def train_and_save_ranker():
    np.random.seed(42)
    n_samples = 5000

    # Synthetic features:
    # 1. interest_match_score (0.0 to 1.0)
    # 2. rating (1.0 to 5.0)
    # 3. cost_score (0.0 to 1.0, 1 = affordable)
    # 4. popularity_index (1 to 100)
    
    interest_match = np.random.uniform(0.0, 1.0, n_samples)
    rating = np.random.uniform(3.0, 5.0, n_samples)
    cost_score = np.random.uniform(0.1, 1.0, n_samples)
    popularity = np.random.uniform(10, 100, n_samples)

    # Target (User engagement probability / relevance score 0-4)
    # Higher rating + higher match + higher popularity = higher engagement
    relevance_raw = (interest_match * 0.45) + ((rating / 5.0) * 0.35) + ((popularity / 100.0) * 0.20)
    
    # Discretize into 0, 1, 2, 3 relevance grades
    relevance = pd.qcut(relevance_raw, q=4, labels=[0, 1, 2, 3]).astype(int)

    X = pd.DataFrame({
        'interest_match': interest_match,
        'rating': rating,
        'cost_score': cost_score,
        'popularity': popularity
    })
    y = relevance

    # Train LightGBM Classifier as Ranker proxy
    model = lgb.LGBMClassifier(
        n_estimators=100,
        learning_rate=0.05,
        max_depth=4,
        random_state=42,
        verbosity=-1
    )
    model.fit(X, y)

    model_dir = os.path.dirname(__file__)
    model_path = os.path.join(model_dir, 'ranker_model.pkl')
    joblib.dump(model, model_path)
    print(f"Model successfully trained & saved to {model_path}")

if __name__ == "__main__":
    train_and_save_ranker()
