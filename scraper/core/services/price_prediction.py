from typing import Iterable, Optional


def predict_price_direction(history: Iterable[dict]) -> dict:
    points = [
        {"index": index, "price": float(item["price"])}
        for index, item in enumerate(reversed(list(history)))
        if item.get("price") is not None
    ]

    if len(points) < 2:
        return {
            "direction": "stable",
            "message": "Not enough history for a confident prediction.",
            "predictedPrice": points[-1]["price"] if points else None,
            "confidence": 0,
        }

    n = len(points)
    sum_x = sum(point["index"] for point in points)
    sum_y = sum(point["price"] for point in points)
    sum_xy = sum(point["index"] * point["price"] for point in points)
    sum_x2 = sum(point["index"] ** 2 for point in points)
    denominator = (n * sum_x2) - (sum_x ** 2)
    slope = ((n * sum_xy) - (sum_x * sum_y)) / denominator if denominator else 0
    intercept = (sum_y - slope * sum_x) / n
    current_price = points[-1]["price"]
    predicted_price = max(0, intercept + slope * n)
    delta = predicted_price - current_price
    threshold = max(current_price * 0.01, 1)

    if delta > threshold:
        direction = "increase"
        message = "Price may increase soon."
    elif delta < -threshold:
        direction = "decrease"
        message = "Price may decrease soon."
    else:
        direction = "stable"
        message = "Price looks mostly stable."

    confidence = min(0.95, max(0.2, abs(delta) / max(current_price, 1)))

    return {
        "direction": direction,
        "message": message,
        "predictedPrice": round(predicted_price, 2),
        "confidence": round(confidence, 2),
    }
