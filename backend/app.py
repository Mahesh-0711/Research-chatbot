from flask import Flask, request, jsonify
from flask_cors import CORS
import google.generativeai as genai
import os
import datetime

# Initialize Flask app
app = Flask(__name__)
CORS(app)

# ✅ Configure Gemini API Key
os.environ["GOOGLE_API_KEY"] = "AIzaSyCV2F7IBqYUT4r1K0jULpVbgI23e7Ggo34"  # 🔒 Replace with your Gemini key
genai.configure(api_key=os.environ["GOOGLE_API_KEY"])

# ✅ Model name (based on your available models)
MODEL_NAME = "models/gemini-2.5-flash"

# ✅ Text file for local chat history buffer
CHAT_HISTORY_FILE = "chat_history.txt"

# ---------------------------------------------------------
# 🔍 Function to check if query is research-related
# ---------------------------------------------------------
def is_research_related(query: str) -> bool:
    research_keywords = [
        "patent", "publication", "journal", "research", "paper",
        "intellectual property", "invention", "citation",
        "academic", "scholarly", "doi", "innovation",
        "experiment", "review", "conference", "methodology",
        "thesis", "dissertation", "scientific"
    ]
    q = query.lower()
    return any(word in q for word in research_keywords)


# ---------------------------------------------------------
# 🧾 Save chat pair to local file with timestamp
# ---------------------------------------------------------
def save_chat_to_file(user_query, bot_response):
    timestamp = datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    with open(CHAT_HISTORY_FILE, "a", encoding="utf-8") as file:
        file.write(f"{timestamp} | User: {user_query}, Bot: {bot_response}\n")


# ---------------------------------------------------------
# 💬 POST endpoint — main chatbot
# ---------------------------------------------------------
@app.route("/ask", methods=["POST"])
def ask_bot():
    data = request.get_json()

    if not data or "query" not in data:
        return jsonify({"error": "Missing 'query'"}), 400

    query = data["query"]
    print(f"\n🟢 Received query: {query}")

    # Check if topic is research-related
    if not is_research_related(query):
        response_text = "⚠️ I can only discuss topics related to research papers, journals, or patents."
        save_chat_to_file(query, response_text)
        return jsonify({"response": response_text})

    try:
        # Generate answer using Gemini
        model = genai.GenerativeModel(MODEL_NAME)
        response = model.generate_content(
            f"Provide a concise academic explanation about: {query}"
        )

        if response and response.text:
            answer = response.text.strip()
        else:
            answer = "No relevant research information found."

        # Save to history buffer
        save_chat_to_file(query, answer)

        print("🤖 Gemini responded successfully.")
        return jsonify({"response": answer})

    except Exception as e:
        print(f"⚠️ Gemini API error: {e}")
        error_text = str(e)
        save_chat_to_file(query, f"Error: {error_text}")
        return jsonify({"error": error_text}), 500


# ---------------------------------------------------------
# 🕘 GET endpoint — fetch stored chat history
# ---------------------------------------------------------
@app.route("/history", methods=["GET"])
def get_chat_history():
    """Return formatted chat history from local text file."""
    if not os.path.exists(CHAT_HISTORY_FILE):
        return jsonify({"history": []})

    history = []
    with open(CHAT_HISTORY_FILE, "r", encoding="utf-8") as file:
        for line in file:
            if "| User:" in line and ", Bot:" in line:
                parts = line.strip().split("| User:")
                time = parts[0].strip()
                content = parts[1].split(", Bot:")
                if len(content) == 2:
                    history.append({
                        "time": time,
                        "user": content[0].strip(),
                        "bot": content[1].strip()
                    })
    return jsonify({"history": history})


# ---------------------------------------------------------
# 🌐 Root route — health check
# ---------------------------------------------------------
@app.route("/", methods=["GET"])
def home():
    return "✅ Research Bot backend with history buffer is running!"


# ---------------------------------------------------------
# 🚀 Run app
# ---------------------------------------------------------
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
