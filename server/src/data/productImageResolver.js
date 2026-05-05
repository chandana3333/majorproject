import { productImageMap } from "./productImageMap.js";
import { categoryFallbackImageMap } from "./categoryFallbackImageMap.js";

const isRemoteImage = (value) => typeof value === "string" && /^https?:\/\//i.test(value);
const FALLBACK_IMAGE = "/images/product-fallback.svg";

export const buildAiProductPrompt = (productName) =>
  `Ultra realistic e-commerce product photo of ${productName}, centered composition, professional studio lighting, soft shadows, high detail textures, clean white background, commercial product photography style, 4k, sharp focus, no text, no logo --no cartoon, no illustration, no CGI`;

export const buildAiProductImageUrl = (productName) => {
  const prompt = encodeURIComponent(buildAiProductPrompt(productName));
  return `https://image.pollinations.ai/prompt/${prompt}?width=1024&height=1024&nologo=true&private=true&enhance=true`;
};

export const getCategoryFallbackImage = (category) =>
  categoryFallbackImageMap[category] || FALLBACK_IMAGE;

export const resolveProductImage = (product) => {
  const mapped = productImageMap[product.id] || productImageMap[product.name];
  if (isRemoteImage(mapped)) {
    return mapped;
  }

  if (isRemoteImage(product.image)) {
    return product.image;
  }

  return FALLBACK_IMAGE;
};

export const getAiFallbackImage = (productName) => buildAiProductImageUrl(productName);
