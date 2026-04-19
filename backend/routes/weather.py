from flask import Blueprint, request, jsonify
from services.weather_service import get_weather, get_forecast

weather_bp = Blueprint("weather", __name__)

@weather_bp.route("/weather", methods=["GET"])
def weather():
    city = request.args.get("city", "")
    if not city:
        return jsonify({"error": "City required"}), 400
    data = get_weather(city)
    return jsonify({"success": True, "data": data})

@weather_bp.route("/forecast", methods=["GET"])
def forecast():
    city = request.args.get("city", "")
    if not city:
        return jsonify({"error": "City required"}), 400
    data = get_forecast(city)
    return jsonify({"success": True, "data": data})
