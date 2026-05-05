from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Iterable, List, Optional
from urllib.parse import quote_plus, urljoin

from bs4 import BeautifulSoup

from core.config.settings import get_search_settings
from core.models.product import Product
from core.services.http_client import HttpClient


@dataclass(frozen=True)
class StoreConfig:
    name: str
    search_url: str
    result_selector: str
    name_selectors: tuple[str, ...]
    price_selectors: tuple[str, ...]
    image_selectors: tuple[str, ...]
    rating_selectors: tuple[str, ...]
    link_selectors: tuple[str, ...]
    blocked_markers: tuple[str, ...] = ()


STORE_CONFIGS = (
    StoreConfig(
        name="Amazon",
        search_url="https://www.amazon.in/s?k={query}",
        result_selector="div[data-component-type='s-search-result']",
        name_selectors=("h2 span", "span.a-size-medium", "span.a-size-base-plus"),
        price_selectors=("span.a-price > span.a-offscreen", "span.a-price-whole"),
        image_selectors=("img.s-image",),
        rating_selectors=("span.a-icon-alt",),
        link_selectors=("a.a-link-normal.s-no-outline", "h2 a"),
        blocked_markers=("captcha", "robot check"),
    ),
    StoreConfig(
        name="Flipkart",
        search_url="https://www.flipkart.com/search?q={query}",
        result_selector="div[data-id], div._1AtVbE",
        name_selectors=("div.KzDlHZ", "a.wjcEIp", "div._4rR01T", "a.s1Q9rs"),
        price_selectors=("div.Nx9bqj", "div._30jeq3"),
        image_selectors=("img.DByuf4", "img._396cs4", "img"),
        rating_selectors=("div.XQDdHH", "div._3LWZlK"),
        link_selectors=("a.CGtC98", "a.wjcEIp", "a._1fQZEK", "a.s1Q9rs"),
        blocked_markers=("please verify", "login"),
    ),
)


class LiveEcommerceScraper:
    def __init__(self, http_client: Optional[HttpClient] = None):
        settings = get_search_settings()
        self.http_client = http_client or HttpClient(timeout_seconds=settings.timeout_seconds, retries=2)
        self.max_results = settings.max_results

    def search(self, query: str, stores: Optional[Iterable[str]] = None) -> List[Product]:
        accepted = {store.lower() for store in stores or ()}
        configs = [config for config in STORE_CONFIGS if not accepted or config.name.lower() in accepted]
        products: List[Product] = []

        for config in configs:
            products.extend(self._search_store(config, query))

        return self._dedupe(products)[: self.max_results]

    def _search_store(self, config: StoreConfig, query: str) -> List[Product]:
        url = config.search_url.format(query=quote_plus(query))
        response = self.http_client.get(url)
        html = response.text
        lowered = html.lower()

        if any(marker in lowered for marker in config.blocked_markers):
            return []

        soup = BeautifulSoup(html, "html.parser")
        products = []

        for card in soup.select(config.result_selector):
            product = self._parse_card(config, card, response.url)
            if product:
                products.append(product)

        return products

    def _parse_card(self, config: StoreConfig, card, base_url: str) -> Optional[Product]:
        name = self._text(card, config.name_selectors)
        price = self._price(self._text(card, config.price_selectors))
        link = self._link(card, config.link_selectors, base_url)

        if not name or price is None or not link:
            return None

        return Product(
            name=name,
            store=config.name,
            price=price,
            discount="",
            rating=self._rating(self._text(card, config.rating_selectors)),
            image=self._image(card, config.image_selectors, base_url),
            link=link,
        )

    def _text(self, card, selectors: tuple[str, ...]) -> str:
        for selector in selectors:
            element = card.select_one(selector)
            if element:
                text = element.get_text(" ", strip=True)
                if text:
                    return re.sub(r"\s+", " ", text)
        return ""

    def _link(self, card, selectors: tuple[str, ...], base_url: str) -> str:
        for selector in selectors:
            element = card.select_one(selector)
            href = element.get("href") if element else ""
            if href:
                return urljoin(base_url, href)
        return ""

    def _image(self, card, selectors: tuple[str, ...], base_url: str) -> str:
        for selector in selectors:
            element = card.select_one(selector)
            if not element:
                continue
            for attr in ("src", "data-src", "data-original", "data-a-dynamic-image"):
                value = element.get(attr)
                if not value:
                    continue
                if attr == "data-a-dynamic-image":
                    match = re.search(r'"([^"]+)"', value)
                    value = match.group(1) if match else ""
                if value:
                    return urljoin(base_url, value)
        return ""

    def _price(self, value: str) -> Optional[float]:
        cleaned = re.sub(r"[^\d.]", "", value or "")
        if not cleaned:
            return None
        try:
            return float(cleaned)
        except ValueError:
            return None

    def _rating(self, value: str) -> Optional[float]:
        match = re.search(r"\d+(\.\d+)?", value or "")
        return float(match.group(0)) if match else None

    def _dedupe(self, products: List[Product]) -> List[Product]:
        seen = set()
        deduped = []
        for product in products:
            key = (product.store, product.link or product.name)
            if key in seen:
                continue
            seen.add(key)
            deduped.append(product)
        return deduped
