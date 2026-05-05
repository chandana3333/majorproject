from core.scrapers.base_scraper import BaseScraper


class NykaaScraper(BaseScraper):
    store_name = "Nykaa"

    def search(self, query: str):
        return [product.to_dict() for product in self.search_store_products(query)]
