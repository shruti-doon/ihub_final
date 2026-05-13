"""
RAG vs. Vanilla LLM Evaluation Script
======================================
BreastCare AI - ihub_final project

This script runs a set of breast-health questions through two approaches:
  1. Vanilla LLM  — Groq (Llama-3.1-8b-instant) with NO retrieved context.
  2. RAG Pipeline — Full retrieve → rerank → generate cycle via pipeline.py.

For each response pair the script computes:
  • Faithfulness Score  — How much of the answer is grounded in the context.
  • Answer Length       — Token estimate of verbosity.
  • Source Coverage     — Number of distinct sources cited (RAG only).
  • Hallucination Flag  — Heuristic detection of facts not in context.
  • Latency (ms)        — End-to-end wall-clock time.
  • Relevance Score     — Keyword-overlap with the question (0-1).

Results are printed as a formatted table and saved to evaluation/results.json.
"""

import os
import sys
import json
import time
import re
from typing import List, Dict, Any

# -- Make sure the backend root is on the path ----------------------------------
sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

from dotenv import load_dotenv
load_dotenv(os.path.join(os.path.dirname(__file__), "../.env"))

from groq import Groq
from rag.pipeline import run_rag_pipeline, GROQ_API_KEY

# ──────────────────────────────────────────────────────────────────────────────
# 1.  GOLDEN QUESTION SET
#     Each entry has a question and the "ground_truth" key facts that a correct
#     answer MUST contain (used for relevance / hallucination scoring).
# ──────────────────────────────────────────────────────────────────────────────
QUESTION_SET: List[Dict[str, Any]] = [
    {
        "id": "Q1",
        "question": "What does a breast lump feel like?",
        "key_facts": ["hard", "knot", "thickened", "benign", "doctor"],
        "category": "Symptoms",
    },
    {
        "id": "Q2",
        "question": "At what age should women start getting mammograms?",
        "key_facts": ["40", "45", "yearly", "average risk"],
        "category": "Screening",
    },
    {
        "id": "Q3",
        "question": "What are the risk factors for breast cancer?",
        "key_facts": ["age", "family history", "BRCA", "hormone", "obesity"],
        "category": "Risk Factors",
    },
    {
        "id": "Q4",
        "question": "How is breast cancer treated?",
        "key_facts": ["surgery", "chemotherapy", "radiation", "hormone therapy"],
        "category": "Treatment",
    },
    {
        "id": "Q5",
        "question": "What is triple negative breast cancer?",
        "key_facts": ["estrogen", "progesterone", "HER2", "receptor", "aggressive"],
        "category": "Subtypes",
    },
    {
        "id": "Q6",
        "question": "How often should I do a breast self-examination?",
        "key_facts": ["monthly", "menstrual", "changes", "lump", "nipple"],
        "category": "Self-Exam",
    },
]

# ──────────────────────────────────────────────────────────────────────────────
# 2.  VANILLA LLM CALL (no context injection)
# ──────────────────────────────────────────────────────────────────────────────
def vanilla_llm_response(question: str, client: Groq) -> Dict[str, Any]:
    """Call Groq with only a base system prompt — no RAG context."""
    system_prompt = (
        "You are a helpful, empathetic breast cancer health companion. "
        "Answer the question to the best of your ability using your trained knowledge."
    )
    start = time.time()
    try:
        resp = client.chat.completions.create(
            messages=[
                {"role": "system", "content": system_prompt},
                {"role": "user", "content": question},
            ],
            model="llama-3.1-8b-instant",
            temperature=0.7,   # Higher temp = more "creative"/hallucination-prone
            max_tokens=512,
        )
        answer = resp.choices[0].message.content
        latency_ms = int((time.time() - start) * 1000)
        return {"answer": answer, "latency_ms": latency_ms, "error": None}
    except Exception as e:
        return {"answer": "", "latency_ms": 0, "error": str(e)}


# ──────────────────────────────────────────────────────────────────────────────
# 3.  SCORING HELPERS
# ──────────────────────────────────────────────────────────────────────────────
def count_tokens_estimate(text: str) -> int:
    """Rough token estimate: ~0.75 words per token (GPT-style)."""
    return max(1, int(len(text.split()) / 0.75))


def relevance_score(answer: str, key_facts: List[str]) -> float:
    """Fraction of key_facts that appear (case-insensitive) in the answer."""
    answer_lower = answer.lower()
    hits = sum(1 for kf in key_facts if kf.lower() in answer_lower)
    return round(hits / len(key_facts), 2)


def faithfulness_score(answer: str, context_chunks: List[str]) -> float:
    """
    Heuristic faithfulness: fraction of answer sentences that contain
    at least one token also present in the retrieved context.
    RAG score = 1.0 means every sentence is grounded.
    Vanilla score is always N/A (0.0) because there is no context.
    """
    if not context_chunks:
        return 0.0
    context_words = set(
        re.sub(r"[^a-z\s]", "", " ".join(context_chunks).lower()).split()
    )
    sentences = [s.strip() for s in re.split(r"[.!?]", answer) if s.strip()]
    if not sentences:
        return 0.0
    grounded = 0
    for sent in sentences:
        sent_words = set(re.sub(r"[^a-z\s]", "", sent.lower()).split())
        # Remove very common stop-words before overlap check
        stop = {"the", "a", "is", "of", "to", "and", "in", "for", "that", "it",
                "with", "on", "be", "are", "was", "as", "at", "an", "by", "or"}
        content_words = sent_words - stop
        if content_words & context_words:
            grounded += 1
    return round(grounded / len(sentences), 2)


def hallucination_flag(answer: str, key_facts: List[str], context_chunks: List[str]) -> bool:
    """
    Flag True if the answer contains numeric claims (ages, %, years)
    that cannot be verified against context OR key_facts.
    This is a lightweight heuristic — not a substitute for LLM-as-judge.
    """
    numbers_in_answer = set(re.findall(r"\b\d+\b", answer))
    all_grounding = " ".join(key_facts + context_chunks)
    numbers_in_grounding = set(re.findall(r"\b\d+\b", all_grounding))
    unverified = numbers_in_answer - numbers_in_grounding
    return len(unverified) > 0


# ──────────────────────────────────────────────────────────────────────────────
# 4.  MAIN EVALUATION LOOP
# ──────────────────────────────────────────────────────────────────────────────
def run_evaluation() -> List[Dict[str, Any]]:
    if not GROQ_API_KEY or GROQ_API_KEY == "your_groq_api_key_here":
        print("⚠  GROQ_API_KEY not set — using mock/fallback responses from pipeline.py.")
        client = None
    else:
        client = Groq(api_key=GROQ_API_KEY)

    results = []
    separator = "─" * 90

    print("\n" + "═" * 90)
    print("  BreastCare AI  │  RAG vs. Vanilla LLM Evaluation")
    print("═" * 90)

    for q in QUESTION_SET:
        print(f"\n{separator}")
        print(f"  [{q['id']}] Category: {q['category']}")
        print(f"  Question: {q['question']}")
        print(separator)

        # ── A. Vanilla LLM ────────────────────────────────────────────────────
        if client:
            vanilla = vanilla_llm_response(q["question"], client)
        else:
            vanilla = {
                "answer": (
                    "[Mock] This is a vanilla LLM response generated from training weights only. "
                    "No external documents were consulted. The model relies solely on patterns "
                    "learned during pre-training on general internet text."
                ),
                "latency_ms": 0,
                "error": None,
            }
        vanilla_rel   = relevance_score(vanilla["answer"], q["key_facts"])
        vanilla_faith = faithfulness_score(vanilla["answer"], [])   # No context → always 0
        vanilla_halluc = hallucination_flag(vanilla["answer"], q["key_facts"], [])
        vanilla_tokens = count_tokens_estimate(vanilla["answer"])

        # ── B. RAG Pipeline ───────────────────────────────────────────────────
        rag_start = time.time()
        rag_answer, rag_sources, rag_chunks = run_rag_pipeline(q["question"], history=[])
        rag_latency_ms = int((time.time() - rag_start) * 1000)

        rag_rel    = relevance_score(rag_answer, q["key_facts"])
        rag_faith  = faithfulness_score(rag_answer, rag_chunks)
        rag_halluc = hallucination_flag(rag_answer, q["key_facts"], rag_chunks)
        rag_tokens = count_tokens_estimate(rag_answer)

        # ── Print comparison ──────────────────────────────────────────────────
        print(f"\n  {'Metric':<30} {'Vanilla LLM':>20} {'RAG Pipeline':>20}")
        print(f"  {'─'*30} {'─'*20} {'─'*20}")
        print(f"  {'Latency (ms)':<30} {vanilla['latency_ms']:>20} {rag_latency_ms:>20}")
        print(f"  {'Response Tokens (est.)':<30} {vanilla_tokens:>20} {rag_tokens:>20}")
        print(f"  {'Relevance Score (0-1)':<30} {vanilla_rel:>20.2f} {rag_rel:>20.2f}")
        print(f"  {'Faithfulness Score (0-1)':<30} {'N/A (no ctx)':>20} {rag_faith:>20.2f}")
        print(f"  {'Sources Cited':<30} {'0':>20} {len(rag_sources):>20}")
        print(f"  {'Hallucination Flag':<30} {str(vanilla_halluc):>20} {str(rag_halluc):>20}")

        print(f"\n  ── VANILLA LLM ANSWER ──")
        print(f"  {vanilla['answer'][:300]}{'...' if len(vanilla['answer']) > 300 else ''}")

        print(f"\n  ── RAG ANSWER ──")
        print(f"  {rag_answer[:300]}{'...' if len(rag_answer) > 300 else ''}")
        if rag_sources:
            src_names = [s.get("name", "?") for s in rag_sources]
            print(f"\n  ── SOURCES: {', '.join(src_names)}")

        results.append({
            "question_id": q["id"],
            "category": q["category"],
            "question": q["question"],
            "vanilla_llm": {
                "answer": vanilla["answer"],
                "latency_ms": vanilla["latency_ms"],
                "tokens_estimate": vanilla_tokens,
                "relevance_score": vanilla_rel,
                "faithfulness_score": "N/A",
                "sources_cited": 0,
                "hallucination_flag": vanilla_halluc,
            },
            "rag_pipeline": {
                "answer": rag_answer,
                "latency_ms": rag_latency_ms,
                "tokens_estimate": rag_tokens,
                "relevance_score": rag_rel,
                "faithfulness_score": rag_faith,
                "sources_cited": len(rag_sources),
                "hallucination_flag": rag_halluc,
                "sources": rag_sources,
                "context_chunks_used": rag_chunks,
            },
        })

    return results


# ──────────────────────────────────────────────────────────────────────────────
# 5.  AGGREGATE SUMMARY
# ──────────────────────────────────────────────────────────────────────────────
def print_summary(results: List[Dict[str, Any]]):
    n = len(results)
    vanilla_rel   = sum(r["vanilla_llm"]["relevance_score"] for r in results) / n
    rag_rel       = sum(r["rag_pipeline"]["relevance_score"] for r in results) / n
    rag_faith     = sum(r["rag_pipeline"]["faithfulness_score"] for r in results) / n
    vanilla_halluc = sum(1 for r in results if r["vanilla_llm"]["hallucination_flag"])
    rag_halluc    = sum(1 for r in results if r["rag_pipeline"]["hallucination_flag"])
    rag_sources   = sum(r["rag_pipeline"]["sources_cited"] for r in results) / n

    print("\n" + "═" * 90)
    print("  AGGREGATE SUMMARY")
    print("═" * 90)
    print(f"\n  {'Metric':<40} {'Vanilla LLM':>20} {'RAG Pipeline':>20}")
    print(f"  {'─'*40} {'─'*20} {'─'*20}")
    print(f"  {'Avg Relevance Score':<40} {vanilla_rel:>20.2f} {rag_rel:>20.2f}")
    print(f"  {'Avg Faithfulness Score':<40} {'N/A':>20} {rag_faith:>20.2f}")
    print(f"  {'Hallucination Flags (out of {n})':<40} {vanilla_halluc:>20} {rag_halluc:>20}")
    print(f"  {'Avg Sources Cited per Answer':<40} {'0':>20} {rag_sources:>20.1f}")
    print(f"  {'Attribution / Traceability':<40} {'None':>20} {'Yes':>20}")
    print(f"  {'Knowledge Freshness':<40} {'Training cutoff':>20} {'Real-time docs':>20}")
    print(f"  {'Domain Specificity':<40} {'Generic':>20} {'i-hub index':>20}")
    print("\n" + "═" * 90)


# ──────────────────────────────────────────────────────────────────────────────
# 6.  ENTRY POINT
# ──────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    results = run_evaluation()
    print_summary(results)

    # Save JSON results
    out_path = os.path.join(os.path.dirname(__file__), "results.json")
    with open(out_path, "w") as f:
        json.dump(results, f, indent=2)
    print(f"\n  ✅  Full results saved to: {out_path}\n")
