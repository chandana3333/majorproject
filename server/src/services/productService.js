import PriceHistory from "../models/PriceHistory.js";
import { demoProducts } from "../data/demoProducts.js";

const SCRAPER_API_URL = process.env.SCRAPER_API_URL || "http://localhost:8000";

const normalizeQuery = (query) => query.toLowerCase().trim();

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);

const enrichProduct = (item) => {
  const comparisons = [...(item.comparisons || [])]
    .filter((comparison) => typeof comparison.price === "number" && comparison.price > 0)
    .sort((a, b) => a.price - b.price);

  const lowestPriceDeal = comparisons[0] || null;
  const highestPriceDeal = comparisons[comparisons.length - 1] || null;
  const bestRatedDeal = [...comparisons].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0] || null;
  const savings = lowestPriceDeal && highestPriceDeal ? highestPriceDeal.price - lowestPriceDeal.price : 0;

  return {
    ...item,
    slug: item.slug,
    image: item.image || lowestPriceDeal?.image || "/images/product-fallback.svg",
    aiImage: item.aiImage,
    basePrice: lowestPriceDeal?.price || item.basePrice || 0,
    bestStore: lowestPriceDeal?.store || "Amazon",
    comparisons,
    lowestPriceDeal,
    highestPriceDeal,
    bestRatedDeal,
    savings,
    marketplaces: {
      amazon_price: comparisons.find((comparison) => comparison.store === "Amazon")?.price || null,
      flipkart_price: comparisons.find((comparison) => comparison.store === "Flipkart")?.price || null,
      nykaa_price: comparisons.find((comparison) => comparison.store === "Nykaa")?.price || null,
      local_store_price: comparisons.find((comparison) => comparison.store === "Local Store")?.price || null
    }
  };
};

const scoreMatch = (product, query) => {
  const haystack = `${product.name} ${product.brand} ${product.category} ${product.description}`.toLowerCase();
  return haystack.includes(query);
};

export const fetchComparedProducts = async ({ query, category }) => {
  const normalizedQuery = normalizeQuery(query);
  const liveProducts = await fetchLiveProducts(query);

  if (liveProducts.length) {
    return liveProducts;
  }

  const filtered = demoProducts
    .map(enrichProduct)
    .filter((product) => {
      const matchesCategory = category ? product.category.toLowerCase() === category.toLowerCase() : true;
      return matchesCategory && scoreMatch(product, normalizedQuery);
    });

  await Promise.all(
    filtered.flatMap((product) =>
      product.comparisons.map((comparison) =>
        PriceHistory.create({
          productSlug: product.slug,
          store: comparison.store,
          price: comparison.price,
          discount: comparison.discount
        })
      )
    )
  );

  return filtered;
};

const toLiveProduct = (item, index) => {
  const slug = slugify(`${item.name}-${item.store || "store"}-${index}`);
  const price = Number(item.price) || 0;
  const comparison = {
    store: item.store || "Marketplace",
    price,
    discount: item.discount || "",
    rating: Number(item.rating) || null,
    image: item.image || "",
    link: item.link || "",
    inStock: true
  };

  return enrichProduct({
    externalId: item.link || slug,
    name: item.name,
    slug,
    brand: item.store || "Live",
    category: "Live Search",
    description: `Live result from ${item.store || "marketplace"}.`,
    image: item.image || "/images/product-fallback.svg",
    rating: Number(item.rating) || 4.2,
    reviews: 0,
    stock: "Live",
    basePrice: price,
    discountPercentage: parseDiscountPercent(item.discount),
    tags: ["live", item.store].filter(Boolean),
    features: ["Live scraped listing", "Price stored for prediction"],
    comparisons: [comparison]
  });
};

const parseDiscountPercent = (discount = "") => {
  const match = String(discount).match(/\d+/);
  return match ? Number(match[0]) : 0;
};

const fetchLiveProducts = async (query) => {
  try {
    const url = `${SCRAPER_API_URL}/search?q=${encodeURIComponent(query)}&stores=Amazon,Flipkart`;
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });

    if (!response.ok) {
      return [];
    }

    const payload = await response.json();
    const products = (payload.products || [])
      .filter((item) => item.name && Number(item.price) > 0)
      .map(toLiveProduct);

    await Promise.all(
      products.flatMap((product) =>
        product.comparisons.map((comparison) =>
          PriceHistory.create({
            productSlug: product.slug,
            store: comparison.store,
            price: comparison.price,
            discount: comparison.discount
          })
        )
      )
    );

    return products;
  } catch (error) {
    console.warn(`Live scraper unavailable, using catalog fallback: ${error.message}`);
    return [];
  }
};

export const getProductBySlug = async (slug) => {
  const source = demoProducts;
  const match = source.find((product) => product.slug === slug);
  return match ? enrichProduct(match) : null;
};

export const getCatalogProducts = async () => {
  return demoProducts.map(enrichProduct);
};
