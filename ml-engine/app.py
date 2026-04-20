from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import os
import sys

# Add models directory to path so we can import train.py
sys.path.append(os.path.join(os.path.dirname(__file__), 'models'))
from models.train import predict_marks, get_student_segment

app = FastAPI(title="Smart Study ML Engine")

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PredictRequest(BaseModel):
    study_duration: float = 0
    focus_level: float = 1
    previous_marks: float = 50

class ClusterRequest(BaseModel):
    study_duration: float = 0
    focus_level: float = 1
    consistency_score: float = 5

@app.get('/api/ml/health')
def health_check():
    return {
        "status": "ML Engine is running",
        "service": "Python FastAPI",
        "docs": "/docs"
    }

@app.post('/api/ml/predict')
def predict(request: PredictRequest):
    try:
        predicted = predict_marks(request.study_duration, request.focus_level, request.previous_marks)
        return {
            "predicted_marks": round(predicted, 2)
        }
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post('/api/ml/cluster')
def cluster(request: ClusterRequest):
    try:
        segment_info = get_student_segment(request.study_duration, request.focus_level, request.consistency_score)
        return segment_info
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

if __name__ == '__main__':
    import uvicorn
    port = int(os.environ.get('PORT', 5001))
    uvicorn.run("app:app", host="0.0.0.0", port=port, reload=True)
