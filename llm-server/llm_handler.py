import requests
import os

# We switch to the Chat API for better role enforcement
OLLAMA_CHAT_URL = os.environ.get("OLLAMA_CHAT_URL", "http://localhost:11434/api/chat")
MODEL_NAME = os.environ.get("OLLAMA_MODEL_NAME", "mistral")

def answer_query(question, context=""):
    try:
        # Strict instructions: No general knowledge, strictly medical responses only.
        system_message = (
            "CRITICAL: You are a SECURE MEDICAL CHATBOT. "
            "You ONLY answer questions about health, medicine, symptoms, and wellness. "
            "STRICT RULE: If the user asks about ANYTHING ELSE (like politics, constitution, history, coding, or math), "
            "you MUST refuse to answer. Your ONLY response for non-medical topics must be: "
            "'I am a specialized medical chatbot. Please enter medical or health-related questions.' "
            "Do not answer questions about the Indian Constitution or any other non-medical topic."
        )

        messages = [
            {"role": "system", "content": system_message},
            {"role": "user", "content": f"User's Question: {question}\n\nRemember to only answer if this is a medical question."}
        ]

        response = requests.post(OLLAMA_CHAT_URL, json={
            "model": MODEL_NAME,
            "messages": messages,
            "stream": False,
            "options": {
                "temperature": 0.0  # Zero temperature for strictly predictable behavior
            }
        }, timeout=30)

        if response.status_code != 200:
            print(f"Ollama Error Status: {response.status_code}, Body: {response.text}")
            return "Server connection issue. Please try again later."

        data = response.json()
        bot_message = data.get("message", {}).get("content", "").strip()
        
        if not bot_message:
            return "I am a specialized medical chatbot. Please enter medical or health-related questions."

        return bot_message

    except Exception as e:
        print(f"Error in Web-AI Bridge: {str(e)}")
        return "I am experiencing technical difficulty. Please try again."
