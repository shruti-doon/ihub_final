import os
from typing import List, Dict, Tuple
from dotenv import load_dotenv
from pinecone import Pinecone
from sentence_transformers import SentenceTransformer
from groq import Groq

# Load environment variables
load_dotenv()

PINECONE_API_KEY = os.getenv("PINECONE_API_KEY")
PINECONE_INDEX_NAME = os.getenv("PINECONE_INDEX_NAME", "i-hub")
PINECONE_HOST = os.getenv("PINECONE_HOST")
GROQ_API_KEY = os.getenv("GROQ_API_KEY")

# Initialize Pinecone
if PINECONE_API_KEY:
    pc = Pinecone(api_key=PINECONE_API_KEY)
    # Using specific host if available, otherwise just use index name
    if PINECONE_HOST:
        pinecone_index = pc.Index(host=PINECONE_HOST)
    else:
        pinecone_index = pc.Index(PINECONE_INDEX_NAME)
else:
    pinecone_index = None
    print("Warning: PINECONE_API_KEY not found.")

# Initialize Groq client
if GROQ_API_KEY and GROQ_API_KEY != "your_groq_api_key_here":
    groq_client = Groq(api_key=GROQ_API_KEY)
else:
    groq_client = None
    print("Warning: GROQ_API_KEY not set properly.")

# Initialize local sentence-transformer for embeddings
try:
    embedding_model = SentenceTransformer("BAAI/bge-large-en-v1.5")
except Exception as e:
    print(f"Failed to load sentence-transformer: {e}")
    embedding_model = None

def rewrite_query(question: str, history: List[Dict]) -> str:
    # MVP: just return the question. 
    return question

def retrieve_chunks(query: str, top_k: int = 3) -> List[Dict]:
    if not pinecone_index or not embedding_model:
        # Fallback to mock data if not configured
        return [
            {
                "text": "A breast lump can feel like a hard knot or thickened tissue. While most lumps are benign, any new lump should be checked by a doctor.",
                "source": {"name": "ACS Clinical Signs Guide"}
            },
            {
                "text": "Women with average risk should consider yearly mammograms starting at age 40, and are highly recommended to have them yearly starting at age 45.",
                "source": {"name": "WHO Screening Guidelines 2024"}
            }
        ]

    # 1. Embed query
    query_embedding = embedding_model.encode(query).tolist()

    # 2. Query Pinecone vector DB
    try:
        response = pinecone_index.query(
            vector=query_embedding,
            top_k=top_k,
            include_metadata=True
        )
        
        chunks = []
        for match in response.matches:
            chunks.append({
                "text": match.metadata.get("text", ""),
                "source": {"name": match.metadata.get("source", "Unknown Source")}
            })
        return chunks
    except Exception as e:
        print(f"Error querying Pinecone: {e}")
        return []

def rerank(query: str, chunks: List[Dict]) -> List[Dict]:
    # MVP: return as-is
    return chunks

def generate_answer(query: str, chunks: List[Dict], history: List[Dict]) -> str:
    context_text = "\n\n".join([c["text"] for c in chunks])
    
    if not groq_client:
        # Mock generation fallback
        if "lump" in query.lower():
             return "A breast lump typically feels like a distinct hard knot or thickened tissue different from the surrounding area. While many lumps are non-cancerous (benign), it's important to have any new or unusual lump evaluated by a healthcare professional."
        elif "mammogram" in query.lower():
             return "For women with an average risk of breast cancer, it is recommended to start yearly mammograms at age 45. However, women have the option to start screening as early as age 40. You should discuss your personal risk factors with your doctor to determine what's right for you."
        return "Based on the guidelines, it's always best to consult a healthcare provider for personalized medical advice regarding any breast health concerns."

    system_prompt = (
        "You are a helpful, empathetic, breast cancer health companion. "
        "Use the following snippets of retrieved context to answer the question. "
        "If you don't know the answer, just say that you don't know. "
        "Keep the answer concise.\n\n"
        f"Context: {context_text}"
    )

    messages = [{"role": "system", "content": system_prompt}]
    
    # Add history
    for msg in history:
        messages.append({"role": msg["role"], "content": msg["content"]})
        
    messages.append({"role": "user", "content": query})

    try:
        chat_completion = groq_client.chat.completions.create(
            messages=messages,
            model="llama-3.1-8b-instant",
            temperature=0.3,
            max_tokens=1024,
        )
        return chat_completion.choices[0].message.content
    except Exception as e:
        print(f"Groq API Error: {e}")
        return "Sorry, I am having trouble connecting to the generation service right now."

def run_rag_pipeline(question: str, history: List[Dict]) -> Tuple[str, List[Dict], List[str]]:
    """Runs the full RAG pipeline and returns answer, sources, and chunks used."""
    
    # 1. Rewrite
    rewritten_query = rewrite_query(question, history)
    
    # 2. Retrieve & Rerank
    raw_chunks = retrieve_chunks(rewritten_query)
    top_chunks = rerank(rewritten_query, raw_chunks)
    
    # 3. Generate
    answer = generate_answer(rewritten_query, top_chunks, history)
    
    # Extract sources for frontend
    sources = []
    seen = set()
    for c in top_chunks:
        src_name = c.get("source", {}).get("name", "Unknown Source")
        if src_name not in seen:
            sources.append({"name": src_name})
            seen.add(src_name)
            
    chunks_used = [c.get("text", "") for c in top_chunks]
    
    return answer, sources, chunks_used
