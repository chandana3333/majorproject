import os
import sys
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

from core.models.product import Product
from core.scrapers.amazon_scraper import AmazonScraper
from core.scrapers.comparison_engine import search_all_platforms
from core.scrapers.flipkart_scraper import FlipkartScraper
from core.scrapers.nykaa_scraper import NykaaScraper
from core.services.product_search_service import ProductSearchService
from core.utils.sample_data import DEFAULT_SAMPLE_KEY, get_sample_results


class FakeProvider:
    def __init__(self, products=None, should_fail=False):
        self.products = products or []
        self.should_fail = should_fail
        self.calls = 0

    def search_products(self, query: str):
        self.calls += 1
        if self.should_fail:
            raise RuntimeError("Live API unavailable")
        return self.products


class LiveSearchTests(unittest.TestCase):
    def test_service_uses_live_results_when_provider_succeeds(self):
        provider = FakeProvider(
            products=[
                Product(
                    name="Sony WH-1000XM5",
                    store="Amazon",
                    price=24990.0,
                    discount="18% off",
                    rating=4.8,
                    image="https://example.com/headphones.jpg",
                    link="https://amazon.in/sony-wh-1000xm5",
                )
            ]
        )
        service = ProductSearchService(provider=provider)
        results = service.search("headphones")

        self.assertEqual(len(results), 1)
        self.assertEqual(results[0].name, "Sony WH-1000XM5")
        self.assertEqual(provider.calls, 1)

    def test_service_falls_back_to_sample_results_for_unknown_live_failure(self):
        service = ProductSearchService(provider=FakeProvider(should_fail=True))
        results = service.search("fashion tops")

        self.assertGreater(len(results), 0)
        self.assertTrue(all(product.source == "sample" for product in results))
        self.assertEqual(results[0].name, get_sample_results("fashion tops")[0]["name"])

    def test_store_scrapers_filter_provider_results(self):
        provider = FakeProvider(
            products=[
                Product("iPhone 15 128GB", "Amazon", 69999.0, "12% off", 4.7, "", "https://amazon.in/iphone"),
                Product("iPhone 15 128GB", "Flipkart", 68990.0, "13% off", 4.6, "", "https://flipkart.com/iphone"),
                Product("Nykaa Matte Luxe Lipstick", "Nykaa", 729.0, "24% off", 4.6, "", "https://nykaa.com/lipstick"),
            ]
        )
        service = ProductSearchService(provider=provider)

        amazon_results = AmazonScraper(search_service=service).search("iphone")
        flipkart_results = FlipkartScraper(search_service=service).search("iphone")
        nykaa_results = NykaaScraper(search_service=service).search("lipstick")

        self.assertEqual(len(amazon_results), 1)
        self.assertEqual(len(flipkart_results), 1)
        self.assertEqual(len(nykaa_results), 1)
        self.assertEqual(amazon_results[0]["store"], "Amazon")
        self.assertEqual(flipkart_results[0]["store"], "Flipkart")
        self.assertEqual(nykaa_results[0]["store"], "Nykaa")

    def test_search_all_platforms_includes_extended_store_comparison_and_orders_highlights(self):
        provider = FakeProvider(
            products=[
                Product("Running Shoes", "Amazon", 3599.0, "28% off", 4.3, "", "https://amazon.in/shoes"),
                Product("Running Shoes", "Myntra", 3499.0, "30% off", 4.4, "", "https://myntra.com/shoes"),
                Product("Running Shoes", "Ajio", 3399.0, "32% off", 4.2, "", "https://ajio.com/shoes"),
                Product("Running Shoes", "Flipkart", 3699.0, "25% off", 4.1, "", "https://flipkart.com/shoes"),
            ]
        )

        from unittest.mock import patch

        with patch("core.scrapers.comparison_engine.build_product_search_provider", return_value=provider):
            results = search_all_platforms("running shoes")

        self.assertEqual({item["store"] for item in results}, {"Amazon", "Myntra", "Ajio", "Flipkart"})
        self.assertEqual(results[0]["store"], "Ajio")

    def test_search_all_platforms_falls_back_to_default_sample_family(self):
        provider = FakeProvider(should_fail=True)

        from unittest.mock import patch

        with patch("core.scrapers.comparison_engine.build_product_search_provider", return_value=provider):
            results = search_all_platforms("completely unknown search")

        self.assertEqual(len(results), 3)
        self.assertEqual(results[0]["name"], get_sample_results(DEFAULT_SAMPLE_KEY)[0]["name"])


if __name__ == "__main__":
    unittest.main()
