from abc import ABC, abstractmethod

from core.services.product_search_service import ProductSearchService


class BaseScraper(ABC):
    store_name = "Unknown"
    store_aliases = ()

    def __init__(self, search_service: ProductSearchService):
        self.search_service = search_service

    @abstractmethod
    def search(self, query: str):
        raise NotImplementedError

    def allowed_store_names(self):
        return (self.store_name, *self.store_aliases)

    def search_store_products(self, query: str):
        return self.search_service.filter_by_store(query, self.allowed_store_names())
