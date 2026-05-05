from core.scrapers.amazon_scraper import AmazonScraper
from core.scrapers.flipkart_scraper import FlipkartScraper
from core.scrapers.nykaa_scraper import NykaaScraper
from core.providers.factory import build_product_search_provider
from core.services.product_search_service import ProductSearchService

SUPPORTED_STORES = {
    "Amazon": ("Amazon", "Amazon.in", "Amazon India"),
    "Flipkart": ("Flipkart",),
    "Nykaa": ("Nykaa",),
    "Myntra": ("Myntra",),
    "Ajio": ("Ajio",),
    "Croma": ("Croma", "Croma Retail"),
    "Reliance Digital": ("Reliance Digital", "RelianceDigital", "Reliance"),
}


def _dedupe_results(items):
    seen = set()
    deduped = []

    for item in items:
        key = (item["store"], item["link"], item["name"])
        if key in seen:
            continue
        seen.add(key)
        deduped.append(item)

    return deduped


def _discount_value(item):
    digits = "".join(ch for ch in str(item.get("discount", "")) if ch.isdigit())
    return int(digits) if digits else 0


def _top_comparison_results(items):
    valid_price = [item for item in items if item.get("price") is not None]
    valid_rating = [item for item in items if item.get("rating") is not None]
    priorities = []

    if valid_price:
        priorities.append(min(valid_price, key=lambda item: item["price"]))
    if valid_rating:
        priorities.append(max(valid_rating, key=lambda item: item["rating"]))
    if items:
        priorities.append(max(items, key=_discount_value))

    priority_keys = {(item["store"], item["link"], item["name"]) for item in priorities}
    remaining = [item for item in items if (item["store"], item["link"], item["name"]) not in priority_keys]
    remaining.sort(key=lambda item: (item.get("price") is None, item.get("price") or float("inf")))

    ordered = []
    for item in priorities + remaining:
        key = (item["store"], item["link"], item["name"])
        if key not in {(entry["store"], entry["link"], entry["name"]) for entry in ordered}:
            ordered.append(item)

    return ordered


def search_all_platforms(query: str):
    search_service = ProductSearchService(provider=build_product_search_provider())
    scrapers = [
        AmazonScraper(search_service=search_service),
        FlipkartScraper(search_service=search_service),
        NykaaScraper(search_service=search_service),
    ]
    combined = []

    for scraper in scrapers:
        combined.extend(scraper.search(query))

    for store_name, aliases in SUPPORTED_STORES.items():
        if store_name in {"Amazon", "Flipkart", "Nykaa"}:
            continue

        combined.extend(
            product.to_dict()
            for product in search_service.filter_by_store(query, aliases)
        )

    return _top_comparison_results(_dedupe_results(combined))
