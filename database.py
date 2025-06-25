from pymongo import MongoClient
import json

# Connect to MongoDB
client = MongoClient("mongodb://localhost:27017/")
db = client["navior"]
places_collection = db["places"]

# Load GeoJSON
with open("Chemnitz.geojson", "r", encoding="utf-8") as f:
    geojson_data = json.load(f)

# Get first non-null key
def get_field(properties, *keys):
    for key in keys:
        if key in properties:
            return properties[key]
    return None

# Improved recursive cleaner that removes empty containers
def clean_dict(d):
    if isinstance(d, dict):
        cleaned = {}
        for k, v in d.items():
            cleaned_v = clean_dict(v)
            # Only keep if value is not None/empty/"null" and not an empty container
            if cleaned_v is not None and cleaned_v != "" and cleaned_v != "null":
                if isinstance(cleaned_v, (dict, list)):
                    if cleaned_v:  # only keep non-empty containers
                        cleaned[k] = cleaned_v
                else:
                    cleaned[k] = cleaned_v
        return cleaned if cleaned else None  # return None if dict is empty
    elif isinstance(d, list):
        cleaned_list = [clean_dict(item) for item in d]
        cleaned_list = [item for item in cleaned_list 
                       if item is not None and item != "" and item != "null"]
        return cleaned_list if cleaned_list else None  # return None if list is empty
    else:
        return d if d is not None and d != "" and d != "null" else None

# Parse and insert
documents = []
skipped_count = 0

for feature in geojson_data["features"]:
    props = feature.get("properties", {})
    coords = feature.get("geometry", {}).get("coordinates", [None, None])
    lon, lat = coords[0], coords[1]

    if lon is None or lat is None:
        skipped_count += 1
        continue

    doc = {
        "name": props.get("name"),
        "type": get_field(props, "amenity", "tourism", "leisure", "shop", "office", "building", "historic", "natural", "man_made"),
        "coordinates": {
            "latitude": lat,
            "longitude": lon
        },
        "location": {
            "street": props.get("addr:street"),
            "house_number": props.get("addr:housenumber"),
            "postcode": props.get("addr:postcode"),
            "city": props.get("addr:city", "Chemnitz")
        },
        "contact": {
            "phone": props.get("phone"),
            "website": props.get("website")
        },
        "opening_hours": props.get("opening_hours"),
        "features": {
            "cuisine": props.get("cuisine"),
            "diet": {
                "vegetarian": props.get("diet:vegetarian"),
                "vegan": props.get("diet:vegan")
            },
            "takeaway": props.get("takeaway"),
            "wheelchair_accessible": props.get("wheelchair"),
            "internet_access": props.get("internet_access"),
            "outdoor_seating": props.get("outdoor_seating")
        },
        "payment_methods": {
            "cash": props.get("payment:cash"),
            "credit_cards": props.get("payment:credit_cards")
        },
        "artwork_details": {
            "artist_name": props.get("artist_name")
        }
    }

    # Clean up None fields and empty containers
    cleaned_doc = clean_dict(doc)
    if cleaned_doc:  # only add if document isn't empty after cleaning
        documents.append(cleaned_doc)

# Insert and log
if documents:
    places_collection.insert_many(documents)

print(f"✅ Inserted: {len(documents)} documents")
print(f"⚠️ Skipped: {skipped_count} documents (missing coordinates)")