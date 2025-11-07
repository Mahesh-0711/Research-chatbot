import requests

API_KEY = "AIzaSyAzKlDsuZ1OCtWSPkkkP3ELckUzadvx6lg"  # 🔹 Replace this with your actual Gemini API key

url = f"https://generativelanguage.googleapis.com/v1/models?key={API_KEY}"

response = requests.get(url)
print(response.json())
