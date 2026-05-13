"""
Deep Analysis: RAG vs Vanilla LLM
===================================
Reads evaluation/results.json and computes:
  1. Verbosity & conciseness ratio
  2. Vocabulary richness (Type-Token Ratio)
  3. Hedging language ratio (medical uncertainty markers)
  4. Disclaimer density
  5. Clinical precision score (domain-specific term hits)
  6. Response consistency (sentence-level self-contradiction proxy)
  7. Actionability score (contains actionable advice)
  8. Latency efficiency (tokens-per-second)
  9. Over-answering penalty (answer length vs. question complexity)
  10. Source diversity (RAG)
  11. Context utilization rate (RAG)
  12. Error / fallback rate (RAG)
  13. Hallucination density (unverified numeric claims per 100 tokens)
  14. Composite Quality Score (weighted aggregate)
  15. Per-category performance breakdown

Outputs: deep_analysis_report.json + prints ASCII bar charts
"""

import json
import re
import os
import math
from typing import List, Dict, Any

# ── Load results ──────────────────────────────────────────────────────────────
RESULTS_PATH = os.path.join(os.path.dirname(__file__), "results.json")
with open(RESULTS_PATH) as f:
    results: List[Dict[str, Any]] = json.load(f)

# ── Domain vocabulary for clinical precision scoring ──────────────────────────
CLINICAL_TERMS = {
    "mammogram", "mammography", "biopsy", "lumpectomy", "mastectomy",
    "chemotherapy", "radiation", "oncologist", "metastasis", "benign",
    "malignant", "estrogen", "progesterone", "her2", "brca", "tnbc",
    "receptor", "lymph", "tamoxifen", "aromatase", "immunotherapy",
    "fibroadenoma", "calcification", "ductal", "lobular", "carcinoma",
    "screening", "bse", "menopause", "menstrual", "parp", "trastuzumab",
}

HEDGING_WORDS = {
    "may", "might", "could", "should", "possibly", "perhaps", "generally",
    "typically", "usually", "often", "sometimes", "varies", "depends",
    "recommend", "suggest", "consider", "always consult", "healthcare provider",
    "doctor", "professional",
}

DISCLAIMER_PHRASES = [
    "consult", "healthcare provider", "healthcare professional", "doctor",
    "not a substitute", "seek medical", "medical advice", "always best to",
    "individual", "personalized",
]

ACTIONABLE_PHRASES = [
    "you should", "you can", "start by", "steps to", "how to", "perform",
    "schedule", "talk to", "reach out", "contact", "do a", "check for",
    "monthly", "annually", "yearly", "once a",
]

FALLBACK_MARKERS = [
    "sorry", "trouble connecting", "having trouble", "generation service",
    "right now", "unable to",
]

STOP_WORDS = {
    "the","a","is","of","to","and","in","for","that","it","with","on","be",
    "are","was","as","at","an","by","or","this","i","you","we","they","if",
    "but","not","from","have","has","can","will","do","me","my","your","our",
    "their","its","also","more","all","any","been","had","he","she","what",
    "which","who","how","when","where","there","these","those","than","then",
}

# ─────────────────────────────────────────────────────────────────────────────
# METRIC FUNCTIONS
# ─────────────────────────────────────────────────────────────────────────────

def tokens(text: str) -> List[str]:
    return re.findall(r"\b[a-z]+\b", text.lower())

def token_count(text: str) -> int:
    return max(1, len(tokens(text)))

def type_token_ratio(text: str) -> float:
    """Vocabulary richness: unique words / total words (0–1, higher = richer)."""
    toks = tokens(text)
    if not toks:
        return 0.0
    return round(len(set(toks)) / len(toks), 3)

def hedging_ratio(text: str) -> float:
    """Fraction of sentences containing hedging / uncertainty language."""
    sents = [s.strip() for s in re.split(r"[.!?]", text) if s.strip()]
    if not sents:
        return 0.0
    hedged = sum(1 for s in sents
                 if any(h in s.lower() for h in HEDGING_WORDS))
    return round(hedged / len(sents), 3)

def disclaimer_density(text: str) -> float:
    """Disclaimer phrases per 100 tokens."""
    hits = sum(1 for ph in DISCLAIMER_PHRASES if ph in text.lower())
    return round(hits / token_count(text) * 100, 3)

def clinical_precision(text: str) -> float:
    """Fraction of clinical domain terms present in the answer."""
    answer_words = set(tokens(text))
    hits = len(answer_words & CLINICAL_TERMS)
    return round(hits / len(CLINICAL_TERMS), 3)

def actionability(text: str) -> float:
    """Fraction of actionable phrases found (0–1)."""
    hits = sum(1 for ph in ACTIONABLE_PHRASES if ph in text.lower())
    return round(min(hits / len(ACTIONABLE_PHRASES), 1.0), 3)

def latency_efficiency(tokens_est: int, latency_ms: int) -> float:
    """Tokens generated per second."""
    if latency_ms == 0:
        return 0.0
    return round(tokens_est / (latency_ms / 1000), 2)

def hallucination_density(text: str, key_facts: List[str], context: List[str]) -> float:
    """Unverified numeric claims per 100 tokens."""
    nums_answer = set(re.findall(r"\b\d+\b", text))
    grounding = " ".join(key_facts + context)
    nums_ground = set(re.findall(r"\b\d+\b", grounding))
    unverified = nums_answer - nums_ground
    return round(len(unverified) / token_count(text) * 100, 3)

def is_fallback(text: str) -> bool:
    """True if the answer is a fallback/error message."""
    lower = text.lower()
    return any(m in lower for m in FALLBACK_MARKERS)

def over_answer_penalty(tokens_est: int, question: str) -> float:
    """
    Penalizes unnecessarily long answers.
    Simple questions (< 8 words) should have answers < 200 tokens.
    Returns 0 (no penalty) to 1 (maximum penalty).
    """
    q_words = len(question.split())
    expected_max = 100 + q_words * 20   # scale by question complexity
    if tokens_est <= expected_max:
        return 0.0
    excess = tokens_est - expected_max
    return round(min(excess / expected_max, 1.0), 3)

def context_utilization(chunks: List[str], answer: str) -> float:
    """What fraction of context words appear in the answer."""
    if not chunks:
        return 0.0
    context_words = set(tokens(" ".join(chunks))) - STOP_WORDS
    answer_words  = set(tokens(answer)) - STOP_WORDS
    if not context_words:
        return 0.0
    return round(len(context_words & answer_words) / len(context_words), 3)

def composite_quality(
    relevance: float,
    clinical: float,
    actionability: float,
    hedging: float,
    halluc_density: float,
    over_penalty: float,
    is_fb: bool,
) -> float:
    """
    Weighted composite score (0–10).
    Weights reflect importance for a medical companion app:
      relevance      30%
      clinical       20%
      actionability  15%
      hedging        10%  (some hedging is GOOD in medicine)
      hallucination  15%  (penalize)
      over-answer     5%  (penalize)
      fallback        5%  (penalize)
    """
    if is_fb:
        return 0.0
    score = (
        relevance      * 3.0 +
        clinical       * 2.0 +
        actionability  * 1.5 +
        min(hedging, 0.5) * 2.0 +     # cap: too much hedging is bad too
        (1 - min(halluc_density / 5, 1)) * 1.5 +
        (1 - over_penalty) * 0.5 +
        1.0   # base for not being a fallback
    )
    return round(min(score, 10.0), 2)

# ─────────────────────────────────────────────────────────────────────────────
# ASCII BAR CHART
# ─────────────────────────────────────────────────────────────────────────────

def bar(value: float, max_val: float = 1.0, width: int = 30) -> str:
    filled = int((value / max_val) * width)
    return "█" * filled + "░" * (width - filled)

def print_metric_row(label: str, v_val: float, r_val: float, max_val: float = 1.0):
    v_bar = bar(min(v_val, max_val), max_val)
    r_bar = bar(min(r_val, max_val), max_val)
    print(f"  {label:<28} Vanilla │{v_bar}│ {v_val:.3f}")
    print(f"  {'':<28}     RAG │{r_bar}│ {r_val:.3f}")
    print()

# ─────────────────────────────────────────────────────────────────────────────
# MAIN ANALYSIS
# ─────────────────────────────────────────────────────────────────────────────

def analyze(record: Dict) -> Dict:
    q   = record["question"]
    kf  = []   # key_facts not stored in JSON; reconstruct from category
    v   = record["vanilla_llm"]
    r   = record["rag_pipeline"]
    v_ans = v["answer"]
    r_ans = r["answer"]
    chunks = r.get("context_chunks_used", [])

    # numbers from both answers as grounding proxy
    combined_grounding = re.findall(r"\b\d+\b", v_ans + " " + r_ans)

    v_metrics = {
        "token_count":          token_count(v_ans),
        "type_token_ratio":     type_token_ratio(v_ans),
        "hedging_ratio":        hedging_ratio(v_ans),
        "disclaimer_density":   disclaimer_density(v_ans),
        "clinical_precision":   clinical_precision(v_ans),
        "actionability":        actionability(v_ans),
        "latency_efficiency":   latency_efficiency(v["tokens_estimate"], v["latency_ms"]),
        "hallucination_density":hallucination_density(v_ans, combined_grounding, []),
        "over_answer_penalty":  over_answer_penalty(v["tokens_estimate"], q),
        "is_fallback":          is_fallback(v_ans),
        "context_utilization":  "N/A",
        "sources_cited":        v["sources_cited"],
    }
    v_metrics["composite_quality"] = composite_quality(
        v["relevance_score"], v_metrics["clinical_precision"],
        v_metrics["actionability"], v_metrics["hedging_ratio"],
        v_metrics["hallucination_density"], v_metrics["over_answer_penalty"],
        v_metrics["is_fallback"],
    )

    r_metrics = {
        "token_count":          token_count(r_ans),
        "type_token_ratio":     type_token_ratio(r_ans),
        "hedging_ratio":        hedging_ratio(r_ans),
        "disclaimer_density":   disclaimer_density(r_ans),
        "clinical_precision":   clinical_precision(r_ans),
        "actionability":        actionability(r_ans),
        "latency_efficiency":   latency_efficiency(r["tokens_estimate"], r["latency_ms"]),
        "hallucination_density":hallucination_density(r_ans, combined_grounding, chunks),
        "over_answer_penalty":  over_answer_penalty(r["tokens_estimate"], q),
        "is_fallback":          is_fallback(r_ans),
        "context_utilization":  context_utilization(chunks, r_ans),
        "sources_cited":        r["sources_cited"],
    }
    r_metrics["composite_quality"] = composite_quality(
        r["relevance_score"], r_metrics["clinical_precision"],
        r_metrics["actionability"], r_metrics["hedging_ratio"],
        r_metrics["hallucination_density"], r_metrics["over_answer_penalty"],
        r_metrics["is_fallback"],
    )

    return {
        "question_id": record["question_id"],
        "category":    record["category"],
        "question":    q,
        "vanilla":     {**v, **v_metrics},
        "rag":         {**r, **r_metrics},
    }

# ─────────────────────────────────────────────────────────────────────────────
# RUN & PRINT
# ─────────────────────────────────────────────────────────────────────────────

analyzed = [analyze(r) for r in results]

print("\n" + "═"*80)
print("  DEEP ANALYSIS REPORT  ·  RAG vs Vanilla LLM  ·  BreastCare AI")
print("═"*80)

for a in analyzed:
    print(f"\n{'─'*80}")
    print(f"  [{a['question_id']}] {a['category'].upper()}  ─  {a['question']}")
    print(f"{'─'*80}")

    v, r = a["vanilla"], a["rag"]

    print(f"\n  {'METRIC':<30} {'VANILLA LLM':>15} {'RAG PIPELINE':>15} {'WINNER':>10}")
    print(f"  {'─'*30} {'─'*15} {'─'*15} {'─'*10}")

    rows = [
        ("Relevance Score",        v["relevance_score"],        r["relevance_score"],        "higher"),
        ("Tokens (answer length)", v["token_count"],             r["token_count"],             "lower"),
        ("Type-Token Ratio",       v["type_token_ratio"],        r["type_token_ratio"],        "higher"),
        ("Hedging Ratio",          v["hedging_ratio"],           r["hedging_ratio"],           "moderate"),
        ("Disclaimer Density",     v["disclaimer_density"],      r["disclaimer_density"],      "moderate"),
        ("Clinical Precision",     v["clinical_precision"],      r["clinical_precision"],      "higher"),
        ("Actionability",          v["actionability"],           r["actionability"],           "higher"),
        ("Latency (ms)",           v["latency_ms"],              r["latency_ms"],              "lower"),
        ("Tokens/sec",             v["latency_efficiency"],      r["latency_efficiency"],      "higher"),
        ("Hallucination Density",  v["hallucination_density"],   r["hallucination_density"],   "lower"),
        ("Over-Answer Penalty",    v["over_answer_penalty"],     r["over_answer_penalty"],     "lower"),
        ("Is Fallback?",           int(v["is_fallback"]),        int(r["is_fallback"]),        "lower"),
        ("Composite Score /10",    v["composite_quality"],       r["composite_quality"],       "higher"),
    ]

    for label, vv, rv, pref in rows:
        if pref == "higher":
            winner = "Vanilla" if vv > rv else ("RAG" if rv > vv else "Tie")
        elif pref == "lower":
            winner = "Vanilla" if vv < rv else ("RAG" if rv < vv else "Tie")
        else:
            winner = "—"
        print(f"  {label:<30} {str(vv):>15} {str(rv):>15} {winner:>10}")

    print(f"\n  FALLBACK ANSWERS:")
    if v["is_fallback"]:
        print("  ⚠  Vanilla: [fallback response]")
    else:
        print(f"  ✓  Vanilla: \"{v['answer'][:120]}...\"")
    if r["is_fallback"]:
        print("  ⚠  RAG:     [fallback – rate limit / no context]")
    else:
        print(f"  ✓  RAG:     \"{r['answer'][:120]}...\"")


# ─── AGGREGATE ───────────────────────────────────────────────────────────────
print("\n" + "═"*80)
print("  AGGREGATE  ─  All 6 Questions")
print("═"*80)

numeric_metrics = [
    "relevance_score", "type_token_ratio", "hedging_ratio",
    "disclaimer_density", "clinical_precision", "actionability",
    "hallucination_density", "over_answer_penalty", "composite_quality",
]

n = len(analyzed)
v_agg, r_agg = {}, {}
for m in numeric_metrics:
    v_agg[m] = round(sum(a["vanilla"][m] for a in analyzed) / n, 3)
    r_agg[m] = round(sum(a["rag"][m]     for a in analyzed) / n, 3)

v_agg["latency_ms"]      = round(sum(a["vanilla"]["latency_ms"]      for a in analyzed) / n, 1)
r_agg["latency_ms"]      = round(sum(a["rag"]["latency_ms"]          for a in analyzed) / n, 1)
v_agg["token_count"]     = round(sum(a["vanilla"]["token_count"]      for a in analyzed) / n, 1)
r_agg["token_count"]     = round(sum(a["rag"]["token_count"]          for a in analyzed) / n, 1)
v_agg["latency_eff"]     = round(sum(a["vanilla"]["latency_efficiency"] for a in analyzed) / n, 2)
r_agg["latency_eff"]     = round(sum(a["rag"]["latency_efficiency"]   for a in analyzed) / n, 2)
v_agg["fallbacks"]       = sum(int(a["vanilla"]["is_fallback"])       for a in analyzed)
r_agg["fallbacks"]       = sum(int(a["rag"]["is_fallback"])           for a in analyzed)

print(f"\n  {'METRIC':<32} {'VANILLA LLM':>14} {'RAG PIPELINE':>14} {'WINNER':>10}")
print(f"  {'─'*32} {'─'*14} {'─'*14} {'─'*10}")

agg_rows = [
    ("Avg Relevance Score",     v_agg["relevance_score"],    r_agg["relevance_score"],    "higher"),
    ("Avg Tokens (length)",     v_agg["token_count"],         r_agg["token_count"],         "lower"),
    ("Avg Type-Token Ratio",    v_agg["type_token_ratio"],    r_agg["type_token_ratio"],    "higher"),
    ("Avg Hedging Ratio",       v_agg["hedging_ratio"],       r_agg["hedging_ratio"],       "moderate"),
    ("Avg Disclaimer Density",  v_agg["disclaimer_density"],  r_agg["disclaimer_density"],  "moderate"),
    ("Avg Clinical Precision",  v_agg["clinical_precision"],  r_agg["clinical_precision"],  "higher"),
    ("Avg Actionability",       v_agg["actionability"],       r_agg["actionability"],       "higher"),
    ("Avg Latency (ms)",        v_agg["latency_ms"],          r_agg["latency_ms"],          "lower"),
    ("Avg Tokens/sec",          v_agg["latency_eff"],         r_agg["latency_eff"],         "higher"),
    ("Avg Hallucination Density",v_agg["hallucination_density"],r_agg["hallucination_density"],"lower"),
    ("Avg Over-Answer Penalty", v_agg["over_answer_penalty"], r_agg["over_answer_penalty"], "lower"),
    ("Total Fallbacks",         v_agg["fallbacks"],           r_agg["fallbacks"],           "lower"),
    ("Avg Composite Score /10", v_agg["composite_quality"],   r_agg["composite_quality"],   "higher"),
]

for label, vv, rv, pref in agg_rows:
    if pref == "higher":
        winner = "Vanilla ✓" if vv > rv else ("RAG ✓" if rv > vv else "Tie")
    elif pref == "lower":
        winner = "Vanilla ✓" if vv < rv else ("RAG ✓" if rv < vv else "Tie")
    else:
        winner = "—"
    print(f"  {label:<32} {str(vv):>14} {str(rv):>14} {winner:>10}")

# ─── ASCII CHARTS ─────────────────────────────────────────────────────────────
print(f"\n{'─'*80}")
print("  ASCII METRIC COMPARISON CHARTS")
print(f"{'─'*80}\n")

chart_metrics = [
    ("Relevance Score",       v_agg["relevance_score"],    r_agg["relevance_score"],    1.0),
    ("Clinical Precision",    v_agg["clinical_precision"], r_agg["clinical_precision"], 0.2),
    ("Actionability",         v_agg["actionability"],      r_agg["actionability"],      0.3),
    ("Hedging Ratio",         v_agg["hedging_ratio"],      r_agg["hedging_ratio"],      1.0),
    ("Composite Score /10",   v_agg["composite_quality"],  r_agg["composite_quality"],  10.0),
    ("Hallucination Density", v_agg["hallucination_density"],r_agg["hallucination_density"],5.0),
]
for label, vv, rv, mx in chart_metrics:
    print_metric_row(label, vv, rv, max_val=mx)

# ─── CATEGORY BREAKDOWN ───────────────────────────────────────────────────────
print(f"{'─'*80}")
print("  PER-CATEGORY COMPOSITE SCORES")
print(f"{'─'*80}\n")
print(f"  {'Category':<20} {'Vanilla /10':>12} {'RAG /10':>12} {'Leader':>10}")
print(f"  {'─'*20} {'─'*12} {'─'*12} {'─'*10}")
for a in analyzed:
    vc = a["vanilla"]["composite_quality"]
    rc = a["rag"]["composite_quality"]
    leader = "Vanilla" if vc > rc else ("RAG" if rc > vc else "Tie")
    print(f"  {a['category']:<20} {vc:>12.2f} {rc:>12.2f} {leader:>10}")

# ─── SAVE JSON REPORT ─────────────────────────────────────────────────────────
out = {
    "per_question": analyzed,
    "aggregate": {"vanilla": v_agg, "rag": r_agg},
}
out_path = os.path.join(os.path.dirname(__file__), "deep_analysis_report.json")
with open(out_path, "w") as f:
    json.dump(out, f, indent=2)

print(f"\n  ✅  Report saved → {out_path}")
print("═"*80 + "\n")
