from core.scrapers.base_scraper import BaseScraper


class AmazonScraper(BaseScraper):
    store_name = "Amazon"
    store_aliases = ("Amazon.in", "Amazon India")

    def search(self, query: str):
        return [product.to_dict() for product in self.search_store_products(query)]
