import os
from dataclasses import dataclass


@dataclass(frozen=True)
class SearchSettings:
    """Central place for live product-search configuration."""

    serpapi_key: str = os.getenv("SERPAPI_KEY", "").strip()
    serpapi_endpoint: str = os.getenv("SERPAPI_ENDPOINT", "https://serpapi.com/search").strip()
    search_country: str = os.getenv("PRODUCT_SEARCH_COUNTRY", "in").strip()
    search_language: str = os.getenv("PRODUCT_SEARCH_LANGUAGE", "en").strip()
    search_location: str = os.getenv("PRODUCT_SEARCH_LOCATION", "India").strip()
    timeout_seconds: int = int(os.getenv("PRODUCT_SEARCH_TIMEOUT", "12"))
    max_results: int = int(os.getenv("PRODUCT_SEARCH_MAX_RESULTS", "30"))


def get_search_settings() -> SearchSettings:
    return SearchSettings()
