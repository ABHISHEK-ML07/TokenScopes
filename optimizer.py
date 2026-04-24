import re

STOPWORDS = {
    "the","a","an","is","are","was","were","be","been","being",
    "have","has","had","do","does","did","will","would","could",
    "should","may","might","shall","to","of","in","on","at","by",
    "for","with","about","as","into","through","during","before",
    "after","above","below","from","up","down","and","but","or",
    "nor","so","yet","both","either","not","no","this","that"
}

WEAK_WORDS = {"very","really","just","quite","basically","actually"}

ALWAYS_KEEP = {
    "explain","compare","summarize","analyze","describe",
    "beginners","examples","steps","benefits","challenges",
    "simple","words","explanation","ai","intelligence"
}

def optimize_prompt(prompt: str, importance: dict):
    words = re.findall(r"\b[\w']+\b|[^\w\s]", prompt)

    # Step 1: attach scores
    scored_words = []
    for word in words:
        meta = importance.get(word, {"score": 0})
        scored_words.append((word, meta["score"]))

    # Step 2: sort by importance (highest first)
    scored_words.sort(key=lambda x: x[1], reverse=True)

    # 🔥 STEP 3: HARD TOKEN LIMIT (KEY FEATURE)
    MAX_WORDS = 6
    keep_count = min(MAX_WORDS, len(scored_words))

    top_words = set([w for w, _ in scored_words[:keep_count]])

    kept = []
    removed = []
    survival_preview = []

    # Step 4: filtering logic
    for word in words:
        lower = word.lower()
        meta = importance.get(word, {"score": 0, "level": "LOW"})

        if lower in ALWAYS_KEEP:
            keep = True

        elif lower in STOPWORDS or lower in WEAK_WORDS:
            keep = False

        elif word in top_words:
            keep = True

        else:
            keep = False

        survival_preview.append({
            "token": word,
            "score": meta["score"],
            "level": meta.get("level", "LOW"),
            "keep": keep
        })

        if keep:
            kept.append(word)
        else:
            removed.append(word)

    # Step 5: clean output
    optimized = " ".join(kept)
    optimized = re.sub(r"\s+([,.;:!?])", r"\1", optimized)

    return {
        "optimized": optimized,
        "tokens_saved": len(removed),
        "removed": removed,
        "survival_preview": survival_preview
    }