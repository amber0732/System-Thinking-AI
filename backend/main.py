from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from gemini_flash.client import SystemThinkingEngine

app = FastAPI(title="System Thinking AI Backend Engine")
engine = SystemThinkingEngine()

class SystemPayload(BaseModel):
    description: str

@app.get("/")
def read_root():
    return {"status": "System Thinking AI backend operational."}

@app.post("/analyze")
def run_analysis(payload: SystemPayload):
    if not payload.description.strip():
        raise HTTPException(status_code=400, detail="Description text space cannot be empty.")
    
    analysis_result = engine.analyze_system(payload.description)
    return {"analysis": analysis_result}
