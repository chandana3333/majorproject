from core.config.settings import get_search_settings
from core.providers.serpapi_provider import SerpApiProductSearchProvider


def build_product_search_provider() -> SerpApiProductSearchProvider:
    return SerpApiProductSearchProvider(settings=get_search_settings())
