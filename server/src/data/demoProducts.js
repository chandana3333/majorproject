import { staticCatalog } from "./staticCatalog.js";

const slugify = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");

const marketplacePriceMap = (product) => [
  { store: "Amazon", price: product.amazon_price, discount: product.discount, rating: product.rating, image: product.image, link: `https://www.amazon.in/s?k=${encodeURIComponent(product.name)}` },
  { store: "Flipkart", price: product.flipkart_price, discount: product.discount, rating: Math.max(3.8, product.rating - 0.1), image: product.image, link: `https://www.flipkart.com/search?q=${encodeURIComponent(product.name)}` },
  { store: "Nykaa", price: product.nykaa_price, discount: product.discount, rating: Math.max(3.7, product.rating - 0.05), image: product.image, link: `https://www.nykaa.com/search/result/?q=${encodeURIComponent(product.name)}` },
  { store: "Local Store", price: product.local_store_price, discount: "Local special", rating: product.rating, image: product.image, link: "#" }
].filter((comparison) => comparison.price && comparison.price > 0);

export const demoProducts = staticCatalog.map((product) => ({
  externalId: product.id,
  name: product.name,
  slug: slugify(product.name),
  brand: product.brand,
  category: product.category,
  description: product.description,
  image: product.image,
  aiImage: product.aiImage,
  rating: product.rating,
  reviews: product.reviews,
  stock: product.stock,
  basePrice: Math.min(
    product.amazon_price || Number.MAX_SAFE_INTEGER,
    product.flipkart_price || Number.MAX_SAFE_INTEGER,
    product.nykaa_price || Number.MAX_SAFE_INTEGER,
    product.local_store_price || Number.MAX_SAFE_INTEGER
  ),
  discountPercentage: Number.parseInt(product.discount, 10) || 0,
  tags: [product.category, product.brand, "phase-2"],
  features: [
    `${product.brand} ${product.category} product`,
    `${product.reviews} verified reviews`,
    `${product.stock} availability`,
    `Compare 4 price sources`
  ],
  comparisons: marketplacePriceMap(product)
}));
