import uvicorn
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import auth, chat

app = FastAPI(title="BreastCare AI Backend", version="1.0.0")

@app.on_event("startup")
def startup_event():
    from rag.pipeline import PINECONE_API_KEY, GROQ_API_KEY
    if not PINECONE_API_KEY:
        print("WARNING: PINECONE_API_KEY is not set. Vector search will use mock data.")
    if not GROQ_API_KEY or GROQ_API_KEY == "your_groq_api_key_here":
        print("WARNING: GROQ_API_KEY is not set. Generation will use mock data.")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For React Native dev
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router, prefix="/auth")
app.include_router(chat.router, prefix="/chat")

@app.get("/health")
def health_check():
    return {"status": "ok"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)
