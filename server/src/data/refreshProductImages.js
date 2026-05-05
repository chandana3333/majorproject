import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { staticCatalog } from "./staticCatalog.js";
import { productImageQueries } from "./productImageQueries.js";
import { buildAiProductImageUrl } from "./productImageResolver.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const outputPath = path.join(__dirname, "productImageMap.js");

const normalize = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();

const scoreMatch = (product, candidate) => {
  const haystack = normalize(`${candidate.title || ""} ${candidate.brand || ""} ${candidate.category || ""}`);
  const needles = normalize(`${product.name} ${product.brand} ${product.category}`).split(" ");
  return needles.reduce((score, token) => (token && haystack.includes(token) ? score + 3 : score), 0);
};

const searchDummyJson = async (term) => {
  const response = await fetch(`https://dummyjson.com/products/search?q=${encodeURIComponent(term)}`);
  if (!response.ok) {
    throw new Error(`DummyJSON search failed for ${term}`);
  }
  const payload = await response.json();
  return payload.products || [];
};

const resolveImageForProduct = async (product) => {
  const queries = productImageQueries[product.id] || [product.name, product.brand, product.category];
  let candidates = [];

  for (const query of queries) {
    try {
      const results = await searchDummyJson(query);
      candidates = [...candidates, ...results];
    } catch (error) {
      console.warn(`Image lookup failed for "${product.name}" using query "${query}"`, error.message);
    }
  }

  if (!candidates.length) {
    return buildAiProductImageUrl(product.name);
  }

  const ranked = [...new Map(candidates.map((candidate) => [candidate.id, candidate])).values()].sort(
    (a, b) => scoreMatch(product, b) - scoreMatch(product, a)
  );

  const best = ranked[0];
  return best?.thumbnail || best?.images?.[0] || buildAiProductImageUrl(product.name);
};

const refreshImages = async () => {
  const entries = {};

  for (const product of staticCatalog) {
    entries[product.id] = await resolveImageForProduct(product);
  }

  const fileContents = `export const productImageMap = ${JSON.stringify(entries, null, 2)};\n`;
  await writeFile(outputPath, fileContents, "utf8");
  console.log(`Wrote image map for ${Object.keys(entries).length} products to ${outputPath}`);
};

refreshImages().catch((error) => {
  console.error(error);
  process.exit(1);
});
