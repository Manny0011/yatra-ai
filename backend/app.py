import os, sys
from flask import Flask, send_from_directory
from dotenv import load_dotenv
from flask import request, jsonify

load_dotenv()

# Frontend folder — one level up from backend/
FRONTEND_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', 'frontend'))

def create_app():
    app = Flask(__name__, static_folder=FRONTEND_DIR, static_url_path="")

    @app.after_request
    def add_cors(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
        return response

    @app.before_request
    def handle_options():
        if request.method == "OPTIONS":
            from flask import Response
            res = Response()
            res.headers["Access-Control-Allow-Origin"] = "*"
            res.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
            res.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
            return res

    # Register blueprints
    from routes.trip import trip_bp
    from routes.weather import weather_bp
    from routes.hotels import hotels_bp
    from routes.places import places_bp

    app.register_blueprint(trip_bp, url_prefix="/api")
    app.register_blueprint(weather_bp, url_prefix="/api")
    app.register_blueprint(hotels_bp, url_prefix="/api")
    app.register_blueprint(places_bp, url_prefix="/api")

    @app.route("/api/health")
    def health():
        return jsonify({"status": "ok", "message": "Yatra AI backend running!"})

    # ✅ Serve frontend on root — works with ngrok!
    @app.route("/", defaults={"path": ""})
    @app.route("/<path:path>")
    def serve_frontend(path):
        if path and os.path.exists(os.path.join(FRONTEND_DIR, path)):
            return send_from_directory(FRONTEND_DIR, path)
        return send_from_directory(FRONTEND_DIR, "index.html")

    return app

if __name__ == "__main__":
    app = create_app()
    port = int(os.getenv("PORT", 5000))
    print(f"🚀 Yatra AI Backend running on http://localhost:{port}")
    print(f"📁 Serving frontend from: {FRONTEND_DIR}")
    app.run(debug=True, host="0.0.0.0", port=port)