import pandas as pd
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.cluster import KMeans
import joblib
import os

MODEL_DIR = os.path.dirname(os.path.abspath(__file__))

def train_marks_predictor(data_path=None):
    """
    Train a simple Linear Regression model to predict marks based on study duration and focus level.
    In reality, this would take dynamic data, but we'll simulate training here.
    """
    # Simulate historical data
    # Columns: [Effective Study Duration (mins), Average Focus Level (1-5), Previous Marks %] -> Target: Predicted Marks %
    X = np.array([
        [120, 3, 60],
        [300, 4, 75],
        [400, 5, 85],
        [50, 2, 40],
        [200, 3, 65],
        [600, 5, 95]
    ])
    y = np.array([65, 80, 90, 45, 70, 98])

    model = LinearRegression()
    model.fit(X, y)
    
    # Save the model
    joblib.dump(model, os.path.join(MODEL_DIR, 'marks_predictor.pkl'))
    return "Model Trained Successfully"

def predict_marks(study_duration, focus_level, previous_marks):
    model_path = os.path.join(MODEL_DIR, 'marks_predictor.pkl')
    if not os.path.exists(model_path):
        train_marks_predictor()
    
    model = joblib.load(model_path)
    X_new = np.array([[study_duration, focus_level, previous_marks]])
    predicted = model.predict(X_new)[0]
    return min(100, max(0, predicted)) # ensure prediction is between 0 and 100

def train_behavior_clusterer():
    """
    Train a KMeans clustering model to segment student behaviors.
    """
    # Simulate historical behavior data
    # Features: [Average Study Duration (mins), Average Focus Level, Consistency Score (0-10)]
    X = np.array([
        [300, 4, 8], # High achievers
        [400, 5, 9],
        [50, 2, 3],  # At-risk
        [120, 3, 5], # Average
        [80, 3, 4],
        [500, 4, 8]
    ])
    
    model = KMeans(n_clusters=3, random_state=42, n_init=10)
    model.fit(X)
    
    joblib.dump(model, os.path.join(MODEL_DIR, 'behavior_cluster.pkl'))
    return "Cluster Model Trained"

def get_student_segment(study_duration, focus_level, consistency_score):
    model_path = os.path.join(MODEL_DIR, 'behavior_cluster.pkl')
    if not os.path.exists(model_path):
        train_behavior_clusterer()
        
    model = joblib.load(model_path)
    X_new = np.array([[study_duration, focus_level, consistency_score]])
    cluster = model.predict(X_new)[0]
    
    segments = {
        0: "Needs Improvement: At risk of falling behind.",
        1: "Average Performer: Steady, but needs more focus for top grades.",
        2: "High Achiever: Consistent and highly focused."
    }
    # Note: the exact mapping might change based on random initialization in real training
    return {
        "cluster_id": int(cluster),
        "cluster_name": f"Segment {cluster}",
        "description": segments.get(int(cluster), "Unknown")
    }

if __name__ == "__main__":
    print("Training models...")
    train_marks_predictor()
    train_behavior_clusterer()
    print("Models ready.")
