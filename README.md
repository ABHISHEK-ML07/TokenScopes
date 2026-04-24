# TokenScope

TokenScope is a prompt intelligence system that shows token usage, response usage, cost, TF-IDF-based importance, and compression preview before and after optimization.

## Features
- Exact token counting
- Real LLM usage tracking
- TF-IDF-based heatmap
- Prompt compression preview
- Standalone UI
- Browser extension
- Live in-chat optimizer helper

## Run
1. Put your OpenAI key in `.env`
2. Install dependencies:
   `pip install -r requirements.txt`
3. Start backend:
   `uvicorn app:app --reload`
4. Open the standalone UI
5. Load the extension in the browser

## Project structure
- `app.py` — FastAPI backend
- `tokenizer.py` — exact token counting
- `importance.py` — TF-IDF scoring and labels
- `optimizer.py` — compression logic
- `pricing.py` — cost calculation
- `index.html` — standalone UI
- `tokenscope-extension/` — browser extension