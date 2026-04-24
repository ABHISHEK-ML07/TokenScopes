import tiktoken

def count_tokens(text: str, model: str = "openai/gpt-4o-mini") -> int:
    try:
        enc = tiktoken.encoding_for_model("gpt-4o-mini")
    except:
        enc = tiktoken.get_encoding("cl100k_base")
    return len(enc.encode(text))