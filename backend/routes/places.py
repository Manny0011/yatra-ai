from flask import Blueprint, request, jsonify
from services.places_service import get_places

places_bp = Blueprint("places", __name__)

@places_bp.route("/places", methods=["GET"])
def places():
    destination = request.args.get("destination", "")
    if not destination:
        return jsonify({"error": "Destination required"}), 400
    data = get_places(destination)
    return jsonify({"success": True, "data": data})
