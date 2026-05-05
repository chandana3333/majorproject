from typing import Iterable, List

from core.models.product import Product
from core.scrapers.live_ecommerce_scraper import LiveEcommerceScraper
from core.utils.sample_data import get_sample_results


def _sample_to_product(item: dict) -> Product:
    return Product(
        name=item["name"],
        store=item["store"],
        price=float(item["price"]) if item.get("price") is not None else None,
        discount=item.get("discount", ""),
        rating=float(item["rating"]) if item.get("rating") is not None else None,
        image=item.get("image", ""),
        link=item.get("link", ""),
        source="sample",
    )


class ProductSearchService:
    """Live product search with graceful fallback to local sample data."""

    def __init__(self, provider=None, live_scraper: LiveEcommerceScraper | None = None):
        self.provider = provider
        self.live_scraper = live_scraper or LiveEcommerceScraper()
        self._cache: dict[str, List[Product]] = {}

    def search(self, query: str) -> List[Product]:
        normalized_query = query.strip().lower()
        if not normalized_query:
            return []

        if normalized_query not in self._cache:
            self._cache[normalized_query] = self._get_results(query.strip())

        return self._cache[normalized_query]

    def filter_by_store(self, query: str, accepted_store_names: Iterable[str]) -> List[Product]:
        accepted = {store_name.strip().lower() for store_name in accepted_store_names}
        return [product for product in self.search(query) if product.store.strip().lower() in accepted]

    def _fallback_results(self, query: str) -> List[Product]:
        return [_sample_to_product(item) for item in get_sample_results(query)]

    def _live_results(self, query: str) -> List[Product]:
        if self.provider:
            return self.provider.search_products(query)
        return self.live_scraper.search(query)

    def _get_results(self, query: str) -> List[Product]:
        try:
            results = self._live_results(query)
            if results:
                return results
        except Exception:
            pass
        return self._fallback_results(query)
