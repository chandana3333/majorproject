export const getProductImageSources = (product) => {
  const ordered = [
    product?.image,
    product?.lowestPriceDeal?.image,
    product?.comparisons?.find((comparison) => comparison?.image)?.image,
    product?.aiImage,
    product?.fallbackImage,
    "/images/product-fallback.svg"
  ];

  return [...new Set(ordered.filter(Boolean))];
};
