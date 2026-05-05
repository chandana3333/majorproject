from core.scrapers.base_scraper import BaseScraper


class FlipkartScraper(BaseScraper):
    store_name = "Flipkart"

    def search(self, query: str):
        return [product.to_dict() for product in self.search_store_products(query)]
