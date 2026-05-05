from abc import ABC, abstractmethod
from typing import List

from core.models.product import Product


class ProductSearchProvider(ABC):
    @abstractmethod
    def search_products(self, query: str) -> List[Product]:
        raise NotImplementedError
