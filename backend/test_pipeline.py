import sys
import os

from rag.pipeline import run_rag_pipeline

def main():
    print("Running test query against RAG pipeline...")
    answer, sources, chunks = run_rag_pipeline("What is a breast lump?", [])
    
    print("\n--- Answer ---")
    print(answer)
    print("\n--- Sources ---")
    print(sources)
    print("\n--- Chunks Used ---")
    for i, c in enumerate(chunks):
        print(f"Chunk {i+1}: {c[:100]}...")

if __name__ == "__main__":
    main()
