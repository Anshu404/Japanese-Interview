import requests

# Set up the request data for Llama2 running on Ollama
data = {
    "model": "llama2",
    # Example: Ask for simple Japanese interview greetings
    "prompt": "Teach me common Japanese greetings used in interviews, with both Japanese text and romaji.",
    "stream": False  # Set to True for streaming responses (most use False)
}

# Ollama's default local endpoint
url = "http://localhost:11434/api/generate"

# Send POST request
response = requests.post(url, json=data)

# Handle the response
if response.status_code == 200:
    result = response.json()
    print("Response:", result["response"])          # The model's generated reply
    print("Total duration (ms):", result["total_duration"])
    # You can add more print/output logic here
else:
    print("Error:", response.status_code, response.text)
