from flask import Flask, jsonify, request

from core.scanner.product_scanner import scan_product
from core.services.price_prediction import predict_price_direction
from core.services.product_search_service import ProductSearchService

app = Flask(__name__)
search_service = ProductSearchService()


@app.after_request
def add_cors_headers(response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
    response.headers["Access-Control-Allow-Methods"] = "GET,POST,OPTIONS"
    return response


@app.get("/health")
def health():
    return jsonify(
        {
            "success": True,
            "mode": "live-scraping",
            "message": "Live marketplace scraping API is ready.",
        }
    )


@app.get("/search")
def search():
    query = request.args.get("q", "").strip()
    if not query:
        return jsonify({"success": False, "message": "q is required"}), 400

    stores = request.args.get("stores", "")
    accepted_stores = [store.strip() for store in stores.split(",") if store.strip()]
    results = (
        search_service.filter_by_store(query, accepted_stores)
        if accepted_stores
        else search_service.search(query)
    )

    return jsonify(
        {
            "success": True,
            "query": query,
            "count": len(results),
            "products": [product.to_dict() for product in results],
        }
    )


@app.post("/predict")
def predict():
    payload = request.get_json(silent=True) or {}
    history = payload.get("history") or []
    return jsonify({"success": True, "prediction": predict_price_direction(history)})


@app.post("/scan")
def scan():
    payload = request.get_json(silent=True) or {}
    image_path = payload.get("image_path")
    barcode = payload.get("barcode")
    result = scan_product(image_path=image_path, barcode=barcode)
    return jsonify({"success": True, "result": result})


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=8000, debug=True)
