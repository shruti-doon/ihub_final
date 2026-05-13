from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Dict, Optional
from rag.pipeline import run_rag_pipeline

router = APIRouter()

class HistoryMessage(BaseModel):
    role: str
    content: str

class ChatQueryRequest(BaseModel):
    question: str
    history: List[HistoryMessage] = []

class FeedbackRequest(BaseModel):
    messageId: str
    feedback: str # "thumbs_up" | "thumbs_down"

@router.post("/query")
async def chat_query(req: ChatQueryRequest):
    try:
        # Pass to RAG pipeline
        answer, sources, chunks_used = run_rag_pipeline(req.question, [m.model_dump() for m in req.history])
        return {
            "answer": answer,
            "sources": sources,
            "chunks_used": chunks_used
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/feedback")
async def chat_feedback(req: FeedbackRequest, background_tasks: BackgroundTasks):
    def save_feedback(msg_id: str, fb: str):
        # Save to DB for evaluation
        print(f"Feedback {fb} recorded for message {msg_id}")
        pass
        
    background_tasks.add_task(save_feedback, req.messageId, req.feedback)
    return {"success": True}
