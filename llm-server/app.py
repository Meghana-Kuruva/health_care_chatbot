from flask import Flask, request, jsonify
from llm_handler import answer_query
from flask_cors import CORS

from pymongo import MongoClient
from datetime import datetime
import sys
import io
import os
from dotenv import load_dotenv

load_dotenv()

# Force stdout to use UTF-8 with fallback to ignore decoding errors
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8', errors='replace')

# MongoDB setup
MONGO_URL = os.environ.get("MONGO_URL")
if not MONGO_URL:
    raise ValueError("MONGO_URL environment variable is missing.")
DB_NAME = os.environ.get("DB_NAME", "chatMessages")
COLLECTION_NAME = os.environ.get("COLLECTION_NAME", "messages")
client = MongoClient(MONGO_URL)
db = client[DB_NAME]
chat_collection = db[COLLECTION_NAME]

app = Flask(__name__)
CORS(app)

@app.route('/query', methods=["POST"])
def query():
    try:
        data = request.get_json()
        print("Incoming data:", data)

        if not data:
            return jsonify({"answer": "No data provided"}), 400

        question = data.get('question') or data.get('message')
        context = data.get('context', '')

        if not question:
            return jsonify({"answer": "Question is required"}), 400

        answer = answer_query(question, context)
        print(" Answer generated:", answer)

        return jsonify({"answer": answer})

    except Exception as e:
        print(f" Error processing request: {str(e)}")
        return jsonify({"answer": "An error occurred while processing your request"}), 500

@app.route('/save-chat', methods=['POST'])
def save_chat():
    try:
        data = request.get_json()
        user_message = data.get('userMessage')
        bot_response = data.get('botResponse')

        if not user_message or not bot_response:
            return jsonify({'error': 'Missing userMessage or botResponse'}), 400

        chat_entry = {
            'userMessage': user_message,
            'botResponse': bot_response,
            'timestamp': datetime.utcnow()
        }

        result = chat_collection.insert_one(chat_entry)
        return jsonify({'message': 'Chat saved successfully', 'id': str(result.inserted_id)})

    except Exception as e:
        print("Error saving chat:", e)
        return jsonify({'error': 'Failed to save chat'}), 500

@app.route('/api/recommendations', methods=['GET'])
def get_recommendations():
    recommendations = [
        "What are common symptoms of the flu?",
        "How can I improve my sleep quality?",
        "What should I eat for a heart-healthy diet?",
        "How do I manage stress effectively?",
        "What are the benefits of regular exercise?"
    ]
    return jsonify({"recommendations": recommendations})

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host='0.0.0.0', port=port, debug=True)
