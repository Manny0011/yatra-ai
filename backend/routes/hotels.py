from flask import Blueprint, request, jsonify
from services.hotel_service import get_hotels

hotels_bp = Blueprint("hotels", __name__)

@hotels_bp.route("/hotels", methods=["GET"])
def hotels():
    destination = request.args.get("destination", "")
    budget = request.args.get("budget", "")
    hotel_type = request.args.get("type", "all")
    if not destination:
        return jsonify({"error": "Destination required"}), 400
    data = get_hotels(destination, budget, hotel_type)
    return jsonify({"success": True, "data": data})
