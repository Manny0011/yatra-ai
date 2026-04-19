import os
import requests

# Hotel data for popular Indian destinations
HOTEL_DATABASE = {
    "manali": [
        {"name": "The Himalayan", "type": "Luxury", "price": 8500, "rating": 4.8, "reviews": 1243, "amenities": ["Pool", "Spa", "Restaurant", "WiFi", "Mountain View"], "address": "Old Manali Road", "image_keyword": "himalayan luxury hotel manali"},
        {"name": "Snow Valley Resorts", "type": "Luxury", "price": 6500, "rating": 4.6, "reviews": 876, "amenities": ["Restaurant", "WiFi", "Valley View", "Bonfire", "Heater"], "address": "Solang Valley Road", "image_keyword": "snow valley resort manali"},
        {"name": "Hotel Beas Residency", "type": "Mid-range", "price": 3200, "rating": 4.3, "reviews": 562, "amenities": ["WiFi", "Restaurant", "River View", "Parking"], "address": "Mall Road, Manali", "image_keyword": "hotel manali riverside"},
        {"name": "Zostel Manali", "type": "Budget", "price": 800, "rating": 4.5, "reviews": 2341, "amenities": ["WiFi", "Common Kitchen", "Bonfire", "Travel Desk"], "address": "Old Manali", "image_keyword": "zostel hostel manali"},
        {"name": "Apple Country Resorts", "type": "Mid-range", "price": 4500, "rating": 4.4, "reviews": 743, "amenities": ["Restaurant", "WiFi", "Garden", "Bonfire", "Valley View"], "address": "Naggar Road", "image_keyword": "apple resort manali"},
    ],
    "goa": [
        {"name": "Taj Exotica Goa", "type": "Luxury", "price": 18000, "rating": 4.9, "reviews": 3421, "amenities": ["Beach Access", "Pool", "Spa", "5 Restaurants", "Water Sports"], "address": "Calangute Beach", "image_keyword": "taj exotica goa luxury beach resort"},
        {"name": "W Goa", "type": "Luxury", "price": 14000, "rating": 4.7, "reviews": 1876, "amenities": ["Infinity Pool", "Beach Bar", "Spa", "DJ Nights", "WiFi"], "address": "Vagator Beach", "image_keyword": "W hotel goa infinity pool"},
        {"name": "The Acacia Hotel", "type": "Mid-range", "price": 5500, "rating": 4.4, "reviews": 932, "amenities": ["Pool", "Restaurant", "WiFi", "Beach Nearby"], "address": "Anjuna", "image_keyword": "acacia hotel goa pool"},
        {"name": "Zostel Goa", "type": "Budget", "price": 700, "rating": 4.6, "reviews": 4532, "amenities": ["WiFi", "Pool", "Beach Access", "Cafe"], "address": "Palolem Beach", "image_keyword": "beach hostel goa"},
        {"name": "Casa Anjuna", "type": "Mid-range", "price": 7200, "rating": 4.5, "reviews": 654, "amenities": ["Heritage", "Garden", "Pool", "Restaurant", "WiFi"], "address": "Anjuna Village", "image_keyword": "boutique heritage hotel goa"},
    ],
    "jaipur": [
        {"name": "Rambagh Palace", "type": "Luxury", "price": 25000, "rating": 4.9, "reviews": 5432, "amenities": ["Palace Stay", "Pool", "Spa", "Fine Dining", "Heritage Tour"], "address": "Bhawani Singh Road", "image_keyword": "rambagh palace jaipur luxury"},
        {"name": "Alsisar Haveli", "type": "Luxury", "price": 8000, "rating": 4.7, "reviews": 1234, "amenities": ["Heritage Haveli", "Pool", "Restaurant", "WiFi", "Rooftop"], "address": "Sansar Chandra Road", "image_keyword": "haveli hotel jaipur heritage"},
        {"name": "Hotel Pearl Palace", "type": "Mid-range", "price": 2500, "rating": 4.6, "reviews": 6543, "amenities": ["Rooftop Restaurant", "WiFi", "Travel Desk", "AC"], "address": "Hari Kishan Somani Marg", "image_keyword": "pearl palace jaipur rooftop"},
        {"name": "Moustache Jaipur", "type": "Budget", "price": 900, "rating": 4.5, "reviews": 3421, "amenities": ["Pool", "Rooftop Bar", "WiFi", "Travel Desk", "Dorms/Private"], "address": "Amer Road", "image_keyword": "moustache hostel jaipur pool"},
        {"name": "Samode Haveli", "type": "Luxury", "price": 12000, "rating": 4.8, "reviews": 876, "amenities": ["Heritage", "Pool", "Fine Dining", "Spa", "Courtyards"], "address": "Gangapole", "image_keyword": "samode haveli jaipur"},
    ],
    "default": [
        {"name": "The Grand Heritage Hotel", "type": "Luxury", "price": 9000, "rating": 4.7, "reviews": 1200, "amenities": ["Pool", "Spa", "Restaurant", "WiFi", "Bar"], "address": "City Center", "image_keyword": "luxury hotel india"},
        {"name": "Comfort Inn & Suites", "type": "Mid-range", "price": 3500, "rating": 4.3, "reviews": 840, "amenities": ["Restaurant", "WiFi", "Parking", "AC", "Room Service"], "address": "Main Market Area", "image_keyword": "comfortable hotel india"},
        {"name": "Budget Stays", "type": "Budget", "price": 1200, "rating": 4.1, "reviews": 420, "amenities": ["WiFi", "AC", "Hot Water", "TV"], "address": "Near Bus Stand", "image_keyword": "budget hotel india clean"},
        {"name": "Backpacker's Paradise", "type": "Budget", "price": 600, "rating": 4.4, "reviews": 1800, "amenities": ["WiFi", "Common Kitchen", "Locker", "Travel Desk"], "address": "Old Town", "image_keyword": "hostel india backpacker"},
    ]
}

def get_hotels(destination, budget_range=None, hotel_type=None):
    dest_key = destination.lower().split(",")[0].strip()
    hotels = HOTEL_DATABASE.get(dest_key, HOTEL_DATABASE["default"]).copy()

    # Filter by type
    if hotel_type and hotel_type != "all":
        hotels = [h for h in hotels if h["type"].lower() == hotel_type.lower()]

    # Filter by budget
    if budget_range:
        if budget_range == "under-10000":
            hotels = [h for h in hotels if h["price"] < 10000]
        elif budget_range == "10000-20000":
            hotels = [h for h in hotels if 10000 <= h["price"] <= 20000]

    # Add dynamic image URLs using Unsplash
    for hotel in hotels:
        keyword = hotel.get("image_keyword", f"hotel {destination}")
        hotel["image_url"] = f"https://source.unsplash.com/400x300/?{keyword.replace(' ', ',')}"

    return {"destination": destination, "hotels": hotels, "total": len(hotels)}


def get_popular_destinations():
    return [
        {"name": "Manali", "state": "Himachal Pradesh", "type": "Hill Station", "best_season": "Mar–Jun, Sep–Nov", "avg_budget": "₹15,000–₹30,000", "image": "manali himalayas snow mountains"},
        {"name": "Goa", "state": "Goa", "type": "Beach", "best_season": "Nov–Feb", "avg_budget": "₹10,000–₹25,000", "image": "goa beach sunset beautiful"},
        {"name": "Jaipur", "state": "Rajasthan", "type": "Heritage", "best_season": "Oct–Mar", "avg_budget": "₹8,000–₹20,000", "image": "jaipur pink city palace"},
        {"name": "Rishikesh", "state": "Uttarakhand", "type": "Adventure & Spiritual", "best_season": "Sep–Jun", "avg_budget": "₹5,000–₹15,000", "image": "rishikesh ganges river yoga"},
        {"name": "Kerala Backwaters", "state": "Kerala", "type": "Nature", "best_season": "Sep–Mar", "avg_budget": "₹15,000–₹35,000", "image": "kerala backwaters houseboat"},
        {"name": "Ladakh", "state": "J&K / Ladakh UT", "type": "Adventure", "best_season": "Jun–Sep", "avg_budget": "₹20,000–₹45,000", "image": "ladakh pangong lake mountains"},
        {"name": "Darjeeling", "state": "West Bengal", "type": "Hill Station", "best_season": "Mar–May, Sep–Nov", "avg_budget": "₹8,000–₹18,000", "image": "darjeeling tea garden himalaya"},
        {"name": "Varanasi", "state": "Uttar Pradesh", "type": "Spiritual", "best_season": "Oct–Mar", "avg_budget": "₹6,000–₹15,000", "image": "varanasi ghat ganges aarti"},
        {"name": "Coorg", "state": "Karnataka", "type": "Nature", "best_season": "Oct–May", "avg_budget": "₹10,000–₹20,000", "image": "coorg coffee plantation misty"},
        {"name": "Andaman", "state": "Andaman & Nicobar", "type": "Beach & Marine", "best_season": "Nov–May", "avg_budget": "₹25,000–₹50,000", "image": "andaman islands crystal clear beach"},
        {"name": "Udaipur", "state": "Rajasthan", "type": "Heritage", "best_season": "Sep–Mar", "avg_budget": "₹12,000–₹28,000", "image": "udaipur lake palace rajasthan"},
        {"name": "Spiti Valley", "state": "Himachal Pradesh", "type": "Adventure", "best_season": "May–Oct", "avg_budget": "₹15,000–₹30,000", "image": "spiti valley monastery himalaya"},
    ]
