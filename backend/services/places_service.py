PLACES_DATABASE = {
    "manali": {
        "lat": 32.2432, "lng": 77.1892,
        "places": [
            {"name": "Hadimba Temple", "type": "Temple", "lat": 32.2396, "lng": 77.1727, "entry_fee": 0, "rating": 4.6},
            {"name": "Solang Valley", "type": "Adventure", "lat": 32.3195, "lng": 77.1505, "entry_fee": 0, "rating": 4.8},
            {"name": "Rohtang Pass", "type": "Scenic", "lat": 32.3720, "lng": 77.2480, "entry_fee": 550, "rating": 4.7},
            {"name": "Old Manali", "type": "Market & Culture", "lat": 32.2532, "lng": 77.1727, "entry_fee": 0, "rating": 4.5},
            {"name": "Manu Temple", "type": "Temple", "lat": 32.2571, "lng": 77.1730, "entry_fee": 0, "rating": 4.3},
            {"name": "Vashisht Hot Springs", "type": "Wellness", "lat": 32.2644, "lng": 77.2044, "entry_fee": 0, "rating": 4.4},
            {"name": "Naggar Castle", "type": "Heritage", "lat": 32.1018, "lng": 77.1603, "entry_fee": 50, "rating": 4.5},
        ]
    },
    "goa": {
        "lat": 15.2993, "lng": 74.1240,
        "places": [
            {"name": "Baga Beach", "type": "Beach", "lat": 15.5550, "lng": 73.7516, "entry_fee": 0, "rating": 4.4},
            {"name": "Dudhsagar Falls", "type": "Waterfall", "lat": 15.3141, "lng": 74.3128, "entry_fee": 400, "rating": 4.7},
            {"name": "Basilica of Bom Jesus", "type": "Heritage", "lat": 15.5009, "lng": 73.9116, "entry_fee": 0, "rating": 4.6},
            {"name": "Anjuna Flea Market", "type": "Market", "lat": 15.5736, "lng": 73.7400, "entry_fee": 0, "rating": 4.3},
            {"name": "Fort Aguada", "type": "Fort", "lat": 15.4885, "lng": 73.7739, "entry_fee": 0, "rating": 4.5},
            {"name": "Palolem Beach", "type": "Beach", "lat": 15.0097, "lng": 74.0231, "entry_fee": 0, "rating": 4.7},
        ]
    },
    "jaipur": {
        "lat": 26.9124, "lng": 75.7873,
        "places": [
            {"name": "Amber Fort", "type": "Heritage", "lat": 26.9855, "lng": 75.8513, "entry_fee": 200, "rating": 4.8},
            {"name": "Hawa Mahal", "type": "Heritage", "lat": 26.9239, "lng": 75.8267, "entry_fee": 50, "rating": 4.6},
            {"name": "City Palace", "type": "Heritage", "lat": 26.9258, "lng": 75.8237, "entry_fee": 400, "rating": 4.7},
            {"name": "Jantar Mantar", "type": "Heritage", "lat": 26.9246, "lng": 75.8242, "entry_fee": 200, "rating": 4.5},
            {"name": "Nahargarh Fort", "type": "Fort", "lat": 26.9383, "lng": 75.8082, "entry_fee": 200, "rating": 4.5},
            {"name": "Johari Bazaar", "type": "Market", "lat": 26.9187, "lng": 75.8199, "entry_fee": 0, "rating": 4.4},
        ]
    },
}

def get_places(destination):
    dest_key = destination.lower().split(",")[0].strip()
    data = PLACES_DATABASE.get(dest_key, {
        "lat": 20.5937, "lng": 78.9629,
        "places": [
            {"name": f"{destination} Main Market", "type": "Market", "lat": 20.5937, "lng": 78.9629, "entry_fee": 0, "rating": 4.2},
            {"name": f"{destination} Viewpoint", "type": "Scenic", "lat": 20.5957, "lng": 78.9729, "entry_fee": 0, "rating": 4.5},
        ]
    })
    return {
        "destination": destination,
        "center": {"lat": data["lat"], "lng": data["lng"]},
        "places": data["places"]
    }
