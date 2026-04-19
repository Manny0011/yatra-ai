import os
import requests
import json
import re
from dotenv import load_dotenv

# Multiple load attempts to ensure .env is found
load_dotenv()
load_dotenv(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env'))
load_dotenv(os.path.join(os.getcwd(), '.env'))

# Read key directly from file as fallback
def get_api_key():
    # First try environment
    key = os.getenv("GROQ_API_KEY")
    if key and key.startswith("gsk_"):
        return key
    
    # Try reading .env file directly
    possible_paths = [
        os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '.env'),
        os.path.join(os.getcwd(), '.env'),
        os.path.join(os.getcwd(), 'backend', '.env'),
    ]
    for path in possible_paths:
        path = os.path.abspath(path)
        if os.path.exists(path):
            with open(path, 'r') as f:
                for line in f:
                    line = line.strip()
                    if line.startswith('GROQ_API_KEY='):
                        key = line.split('=', 1)[1].strip()
                        if key and key.startswith("gsk_"):
                            return key
    return None

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
GROQ_MODEL = "llama-3.3-70b-versatile"
MAX_TOKENS = 4000


def call_groq(messages, temperature=0.7, max_tokens=MAX_TOKENS):
    api_key = get_api_key()
    
    if not api_key:
        raise Exception("GROQ_API_KEY nahi mili. backend/.env mein check karo.")

    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }

    payload = {
        "model": GROQ_MODEL,
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }

    resp = requests.post(GROQ_URL, headers=headers, json=payload, timeout=60)

    if resp.status_code == 401:
        raise Exception("Invalid Groq API key. console.groq.com se nayi key lo.")
    if resp.status_code == 429:
        raise Exception("Rate limit. 1 minute baad try karo.")
    if not resp.ok:
        try:
            msg = resp.json().get("error", {}).get("message", resp.text)
        except:
            msg = resp.text
        raise Exception(f"Groq error ({resp.status_code}): {msg}")

    return resp.json()["choices"][0]["message"]["content"]


def clean_json(content):
    content = content.strip()
    if "```" in content:
        match = re.search(r"```(?:json)?\s*([\s\S]*?)```", content)
        if match:
            content = match.group(1).strip()

    start = content.find("{")
    if start == -1:
        raise ValueError("No JSON found")

    depth = 0
    end = -1
    for i in range(start, len(content)):
        if content[i] == "{":
            depth += 1
        elif content[i] == "}":
            depth -= 1
            if depth == 0:
                end = i + 1
                break

    if end == -1:
        content = content[start:]
        open_braces = content.count("{") - content.count("}")
        open_brackets = content.count("[") - content.count("]")
        content = re.sub(r",\s*$", "", content.rstrip())
        content += "]" * open_brackets + "}" * open_braces
    else:
        content = content[start:end]

    content = re.sub(r",\s*([}\]])", r"\1", content)
    return json.loads(content)


def generate_trip_plan(from_city, destination, start_date, end_date, budget, activities, travelers=1):
    budget_map = {
        "under-10000":   "Under Rs 10,000",
        "10000-20000":   "Rs 10,000 to 20,000",
        "20000-50000":   "Rs 20,000 to 50,000",
        "50000-100000":  "Rs 50,000 to 1,00,000",
        "above-100000":  "Above Rs 1,00,000"
    }
    budget_label = budget_map.get(budget, budget)

    from datetime import datetime
    try:
        d1 = datetime.strptime(start_date, "%Y-%m-%d")
        d2 = datetime.strptime(end_date, "%Y-%m-%d")
        days = max(1, (d2 - d1).days + 1)
    except:
        days = 3

    system_prompt = (
        "You are a travel planner for India. "
        "Respond ONLY with a single valid JSON object. "
        "Do NOT include any explanation, markdown, backticks, or extra text. "
        "Start your response with { and end with }."
    )

    user_prompt = f"""Create a {days}-day India trip plan from {from_city} to {destination}.
Dates: {start_date} to {end_date}. Budget: {budget_label}/person. Travelers: {travelers}. Activities: {activities}.

Return ONLY this JSON, no other text:
{{
  "trip_title": "...",
  "destination": "{destination}",
  "duration_days": {days},
  "total_budget_estimate": 15000,
  "highlights": ["h1", "h2", "h3"],
  "best_time_to_visit": "...",
  "weather_during_trip": "...",
  "days": [
    {{
      "day": 1,
      "date": "{start_date}",
      "theme": "...",
      "morning":   {{"time": "09:00 AM", "activity": "...", "description": "...", "cost": 200, "tips": "..."}},
      "afternoon": {{"time": "01:00 PM", "activity": "...", "description": "...", "cost": 300, "tips": "..."}},
      "evening":   {{"time": "06:00 PM", "activity": "...", "description": "...", "cost": 150, "tips": "..."}},
      "night":     {{"time": "08:30 PM", "activity": "...", "description": "...", "cost": 400, "tips": "..."}}
    }}
  ],
  "budget_breakdown": {{
    "transport": 3000, "accommodation": 4000, "food": 3000,
    "sightseeing": 2000, "shopping": 1500, "miscellaneous": 1500
  }},
  "top_restaurants": [
    {{"name": "...", "cuisine": "...", "price_range": "Rs 300-600", "specialty": "...", "rating": 4.3}},
    {{"name": "...", "cuisine": "...", "price_range": "Rs 200-400", "specialty": "...", "rating": 4.1}}
  ],
  "top_hotels": [
    {{"name": "...", "type": "Budget", "price_per_night": 1200, "rating": 4.0, "amenities": ["WiFi", "AC"], "address": "..."}},
    {{"name": "...", "type": "Mid-range", "price_per_night": 3500, "rating": 4.3, "amenities": ["WiFi", "Pool"], "address": "..."}}
  ],
  "must_visit_places": [
    {{"name": "...", "type": "...", "entry_fee": 0, "best_time": "Morning", "description": "...", "lat": 24.5, "lng": 73.6}},
    {{"name": "...", "type": "...", "entry_fee": 50, "best_time": "Evening", "description": "...", "lat": 24.6, "lng": 73.7}}
  ],
  "travel_tips": ["tip1", "tip2", "tip3"],
  "packing_list": ["item1", "item2", "item3", "item4"],
  "emergency_contacts": {{"police": "100", "ambulance": "108", "tourist_helpline": "1800-11-1363"}}
}}"""

    last_err = None
    for attempt in range(2):
        content = call_groq([
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt}
        ], temperature=0.3 if attempt == 0 else 0.1, max_tokens=MAX_TOKENS)
        try:
            return clean_json(content)
        except Exception as e:
            last_err = str(e)
            continue

    raise Exception(f"JSON parse error: {last_err}")


def chat_with_ai(message, context=""):
    system_prompt = (
        "You are Yatra AI, a friendly Indian travel assistant. "
        "Give helpful, concise answers about Indian destinations, food, tips, and logistics. "
        "Use emojis. Keep under 150 words."
    )
    messages = [{"role": "system", "content": system_prompt}]
    if context:
        messages.append({"role": "user", "content": f"Context: {context}"})
    messages.append({"role": "user", "content": message})
    return call_groq(messages, temperature=0.7, max_tokens=500)