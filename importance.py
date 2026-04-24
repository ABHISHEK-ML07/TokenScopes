import re
from sklearn.feature_extraction.text import TfidfVectorizer

WORD_RE = re.compile(r"\b[\w']+\b")

STOPWORDS = {
    "the","a","an","is","are","was","were","be","been","being",
    "have","has","had","do","does","did","will","would","could",
    "should","may","might","shall","to","of","in","on","at","by",
    "for","with","about","as","into","through","during","before",
    "after","above","below","from","up","down","and","but","or",
    "nor","so","yet","both","either","not","no","this","that",
    "these","those","it","its","i","you","we","they","he","she",
    "me","my","your","our","their","them","then","than","too"
}

INTENT_WORDS = {
    "explain","compare","summarize","analyze","describe","list",
    "evaluate","generate","translate","classify","predict","optimize",
    "write","create","find","calculate","show","identify","suggest",
    "define","detail","help","rewrite","trim","reduce","highlight"
}

REFERENCE_CORPUS = [
    "Explain renewable energy adoption with benefits and challenges",
    "Summarize the article in simple words",
    "Compare two prompts and show token savings",
    "Write a short answer with key points only",
    "Help me understand machine learning in plain English",
    "Analyze the paragraph and highlight important terms",
    "Give a concise explanation with examples",
    "Rewrite this prompt to reduce token usage",
    "What are the main differences between supervised and unsupervised learning",
    "How does natural language processing work in transformers",
    "Describe the impact of climate change on coastal cities",
    "List the top five programming languages for data science"
]

# ✅ REQUIRED FUNCTION (THIS WAS MISSING)
def compute_tfidf_scores(prompt: str) -> dict:
    docs = REFERENCE_CORPUS + [prompt]

    vectorizer = TfidfVectorizer(
        lowercase=True,
        token_pattern=r"(?u)\b[\w']+\b",
        sublinear_tf=True,
    )

    matrix = vectorizer.fit_transform(docs)
    vocab = vectorizer.get_feature_names_out()
    scores = matrix[-1].toarray().ravel()

    return {term: float(score) for term, score in zip(vocab, scores)}

# ✅ REQUIRED FUNCTION
def classify_importance(prompt: str, score_map: dict) -> dict:
    tokens = WORD_RE.findall(prompt)
    result = {}

    non_zero = sorted(v for v in score_map.values() if v > 0)
    p75 = non_zero[int(len(non_zero) * 0.75)] if non_zero else 0
    p40 = non_zero[int(len(non_zero) * 0.40)] if non_zero else 0

    for idx, token in enumerate(tokens):
        lower = token.lower()
        score = score_map.get(lower, 0)

        if lower in STOPWORDS:
            score = 0
            level = "LOW"

        elif lower in INTENT_WORDS:
            score = max(score, 1.0)
            level = "HIGH"

        elif re.match(r"^\d", token):
            score = max(score, 0.8)
            level = "HIGH"

        elif idx > 0 and token[:1].isupper() and lower not in STOPWORDS:
            score = max(score, 0.7)
            level = "HIGH"

        else:
            if score >= p75 and score > 0:
                level = "HIGH"
            elif score >= p40 and score > 0:
                level = "MEDIUM"
            else:
                level = "LOW"

        result[token] = {
            "score": round(score, 4),
            "level": level
        }

    return result