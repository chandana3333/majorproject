from typing import Any, Dict, List, Optional

import requests

from core.config.settings import SearchSettings
from core.exceptions.search_errors import (
    ProductSearchConfigurationError,
    ProductSearchError,
)
from core.models.product import Product
from core.providers.base import ProductSearchProvider
from core.services.http_client import HttpClient


class SerpApiProductSearchProvider(ProductSearchProvider):
    """
    Fetches live shopping results from SerpApi's Google Shopping engine.

    Docs reference: https://serpapi.com/google-shopping-api
    """

    STORE_ALIASES = {
        "Amazon": {"amazon", "amazon.in", "amazon india"},
        "Flipkart": {"flipkart"},
        "Nykaa": {"nykaa"},
        "Myntra": {"myntra"},
        "Ajio": {"ajio"},
        "Croma": {"croma", "croma retail"},
        "Reliance Digital": {"reliance digital", "reliancedigital", "reliance"},
    }

    def __init__(self, settings: SearchSettings, http_client: Optional[HttpClient] = None):
        self.settings = settings
        self.http_client = http_client or HttpClient(timeout_seconds=settings.timeout_seconds)

    def search_products(self, query: str) -> List[Product]:
        if not self.settings.serpapi_key:
            raise ProductSearchConfigurationError(
                "SERPAPI_KEY is missing. Add it to your environment to enable live product search."
            )

        params = {
            "engine": "google_shopping",
            "q": query,
            "api_key": self.settings.serpapi_key,
            "gl": self.settings.search_country,
            "hl": self.settings.search_language,
            "location": self.settings.search_location,
            "no_cache": "true",
        }

        try:
            payload = self.http_client.get_json(self.settings.serpapi_endpoint, params=params)
        except requests.RequestException as exc:
            raise ProductSearchError(f"Live product search request failed: {exc}") from exc

        shopping_results = payload.get("shopping_results", [])
        normalized_results: List[Product] = []
        seen_links = set()

        for item in shopping_results[: self.settings.max_results]:
            product = self._normalize_product(item)
            if product and product.link not in seen_links:
                normalized_results.append(product)
                seen_links.add(product.link)

        return normalized_results

    def _normalize_product(self, item: Dict[str, Any]) -> Optional[Product]:
        name = (item.get("title") or "").strip()
        store = self._normalize_store_name(
            item.get("source")
            or item.get("seller")
            or item.get("merchant")
            or ""
        )
        link = (
            item.get("product_link")
            or item.get("link")
            or item.get("serpapi_product_api")
            or ""
        ).strip()

        if not name or not store:
            return None

        return Product(
            name=name,
            store=store,
            price=self._extract_price(item),
            discount=self._extract_discount(item),
            rating=self._to_float(item.get("rating")),
            image=(item.get("thumbnail") or "").strip(),
            link=link,
        )

    def _extract_price(self, item: Dict[str, Any]) -> Optional[float]:
        extracted_price = item.get("extracted_price")
        if extracted_price is not None:
            return self._to_float(extracted_price)

        return self._to_float(item.get("price"))

    def _extract_discount(self, item: Dict[str, Any]) -> str:
        for extension in item.get("extensions", []):
            text = str(extension).strip()
            if "off" in text.lower():
                return text
        return ""

    def _normalize_store_name(self, raw_store: Any) -> str:
        store_name = str(raw_store or "").strip()
        normalized = store_name.lower()

        for canonical_name, aliases in self.STORE_ALIASES.items():
            if normalized in aliases or any(alias in normalized for alias in aliases):
                return canonical_name

        return store_name

    def _to_float(self, value: Any) -> Optional[float]:
        if value in (None, ""):
            return None

        if isinstance(value, (int, float)):
            return float(value)

        cleaned = "".join(ch for ch in str(value) if ch.isdigit() or ch == ".")
        if not cleaned:
            return None

        try:
            return float(cleaned)
        except ValueError:
            return None
