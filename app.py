import os
from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from openai import OpenAI

from tokenizer import count_tokens
from importance import compute_tfidf_scores, classify_importance
from optimizer import optimize_prompt
from pricing import calculate_cost

load_dotenv()

client = OpenAI(
    api_key=os.getenv("OPENAI_API_KEY"),
    base_url=os.getenv("OPENAI_BASE_URL"),
    default_headers={
        "HTTP-Referer": "http://localhost:8000",
        "X-Title": "TokenScope"
    }
)

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PromptRequest(BaseModel):
    prompt: str
    model: str = "openai/gpt-4o-mini"

@app.get("/")
def home():
    return {"status": "running"}

@app.post("/analyze")
def analyze(req: PromptRequest):
    try:
        prompt = req.prompt
        model = req.model

        local_tokens = count_tokens(prompt)

        score_map = compute_tfidf_scores(prompt)
        importance = classify_importance(prompt, score_map)

        opt = optimize_prompt(prompt, importance)

        response = client.chat.completions.create(
            model=model,
            messages=[{"role":"user","content":prompt}]
        )

        usage = response.usage

        return {
            "prompt_tokens": usage.prompt_tokens,
            "response_tokens": usage.completion_tokens,
            "total_tokens": usage.total_tokens,
            "cost": calculate_cost(model, usage.prompt_tokens, usage.completion_tokens),
            "optimized_prompt": opt["optimized"],
            "tokens_saved": opt["tokens_saved"],
            "importance": importance
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))