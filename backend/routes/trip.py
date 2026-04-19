from flask import Blueprint, request, jsonify
from services.ai_service import generate_trip_plan, chat_with_ai

trip_bp = Blueprint("trip", __name__)

@trip_bp.route("/generate-trip", methods=["POST"])
def generate_trip():
    try:
        data = request.get_json()
        required = ["from_city", "destination", "start_date", "end_date", "budget"]
        for field in required:
            if not data.get(field):
                return jsonify({"success": False, "error": f"Missing field: {field}"}), 400

        result = generate_trip_plan(
            from_city=data["from_city"],
            destination=data["destination"],
            start_date=data["start_date"],
            end_date=data["end_date"],
            budget=data["budget"],
            activities=data.get("activities", "sightseeing, local food"),
            travelers=data.get("travelers", 1)
        )
        return jsonify({"success": True, "data": result})

    except Exception as e:
        err_msg = str(e)
        if "401" in err_msg or "invalid_api_key" in err_msg.lower():
            friendly = "Invalid OpenRouter API key. Please update OPENROUTER_API_KEY in backend/.env"
        elif "All models failed" in err_msg:
            friendly = "All free models are rate limited right now. Please wait 1-2 minutes and try again."
        elif "429" in err_msg or "rate_limit" in err_msg.lower():
            friendly = "Rate limit hit. Please wait 1 minute and try again."
        elif "OPENROUTER_API_KEY not found" in err_msg:
            friendly = "API key missing. Add OPENROUTER_API_KEY in backend/.env file."
        else:
            friendly = err_msg
        return jsonify({"success": False, "error": friendly}), 500


@trip_bp.route("/chat", methods=["POST"])
def chat():
    try:
        data = request.get_json()
        message = data.get("message", "")
        context = data.get("context", "")
        if not message:
            return jsonify({"error": "Message required"}), 400
        response = chat_with_ai(message, context)
        return jsonify({"success": True, "response": response})
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500


@trip_bp.route("/destinations", methods=["GET"])
def get_destinations():
    from services.hotel_service import get_popular_destinations
    return jsonify({"success": True, "data": get_popular_destinations()})