import os
import requests

OPENWEATHER_KEY = os.getenv("OPENWEATHER_API_KEY", "")
BASE_URL = "https://api.openweathermap.org/data/2.5"

# Fallback weather data for Indian cities when no API key
CITY_WEATHER_DEFAULTS = {
    "manali": {"temp": 12, "desc": "Cool & Cloudy", "humidity": 72, "wind": 14, "icon": "04d"},
    "goa": {"temp": 31, "desc": "Sunny & Humid", "humidity": 80, "wind": 18, "icon": "01d"},
    "jaipur": {"temp": 34, "desc": "Hot & Sunny", "humidity": 30, "wind": 12, "icon": "01d"},
    "shimla": {"temp": 10, "desc": "Pleasant & Misty", "humidity": 68, "wind": 10, "icon": "50d"},
    "kerala": {"temp": 28, "desc": "Warm & Tropical", "humidity": 85, "wind": 15, "icon": "10d"},
    "mumbai": {"temp": 32, "desc": "Hot & Humid", "humidity": 78, "wind": 20, "icon": "02d"},
    "delhi": {"temp": 36, "desc": "Hot & Sunny", "humidity": 40, "wind": 16, "icon": "01d"},
    "darjeeling": {"temp": 14, "desc": "Cool & Foggy", "humidity": 75, "wind": 8, "icon": "50d"},
    "rishikesh": {"temp": 26, "desc": "Pleasant", "humidity": 55, "wind": 12, "icon": "02d"},
    "ladakh": {"temp": 5, "desc": "Cold & Clear", "humidity": 25, "wind": 20, "icon": "01d"},
}

def get_weather(city):
    if OPENWEATHER_KEY and OPENWEATHER_KEY != "your_openweather_api_key_here":
        try:
            url = f"{BASE_URL}/weather?q={city},IN&appid={OPENWEATHER_KEY}&units=metric"
            resp = requests.get(url, timeout=10)
            data = resp.json()
            if resp.status_code == 200:
                return {
                    "city": data["name"],
                    "temp": round(data["main"]["temp"]),
                    "feels_like": round(data["main"]["feels_like"]),
                    "humidity": data["main"]["humidity"],
                    "wind_speed": round(data["wind"]["speed"] * 3.6),
                    "description": data["weather"][0]["description"].title(),
                    "icon": data["weather"][0]["icon"],
                    "icon_url": f"https://openweathermap.org/img/wn/{data['weather'][0]['icon']}@2x.png",
                    "min_temp": round(data["main"]["temp_min"]),
                    "max_temp": round(data["main"]["temp_max"]),
                    "visibility": data.get("visibility", 10000) // 1000,
                    "source": "live"
                }
        except Exception:
            pass

    # Fallback
    city_key = city.lower().split(",")[0].strip()
    defaults = CITY_WEATHER_DEFAULTS.get(city_key, {
        "temp": 25, "desc": "Pleasant", "humidity": 60, "wind": 12, "icon": "02d"
    })
    return {
        "city": city.title(),
        "temp": defaults["temp"],
        "feels_like": defaults["temp"] - 2,
        "humidity": defaults["humidity"],
        "wind_speed": defaults["wind"],
        "description": defaults["desc"],
        "icon": defaults["icon"],
        "icon_url": f"https://openweathermap.org/img/wn/{defaults['icon']}@2x.png",
        "min_temp": defaults["temp"] - 4,
        "max_temp": defaults["temp"] + 4,
        "visibility": 10,
        "source": "estimated"
    }


def get_forecast(city):
    """7-day forecast (mock for Indian cities when no API key)"""
    import random, datetime
    base = get_weather(city)
    base_temp = base["temp"]
    days = []
    for i in range(7):
        date = datetime.date.today() + datetime.timedelta(days=i)
        days.append({
            "date": date.strftime("%d %b"),
            "day": date.strftime("%a"),
            "temp_max": base_temp + random.randint(-2, 4),
            "temp_min": base_temp - random.randint(2, 6),
            "description": random.choice(["Sunny", "Partly Cloudy", "Cloudy", "Clear"]),
            "humidity": base["humidity"] + random.randint(-10, 10),
            "rain_chance": random.randint(0, 40)
        })
    return {"city": city, "forecast": days}
