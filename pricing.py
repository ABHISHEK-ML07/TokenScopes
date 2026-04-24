MODEL_PRICING = {
    "openai/gpt-4o-mini": {
        "input_per_1m": 0.15,
        "output_per_1m": 0.60
    }
}

def calculate_cost(model, input_tokens, output_tokens):
    rate = MODEL_PRICING["openai/gpt-4o-mini"]
    return round(
        (input_tokens/1e6)*rate["input_per_1m"] +
        (output_tokens/1e6)*rate["output_per_1m"],
        8
    )