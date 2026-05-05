import { Heart, Sparkles, Star, Store, TrendingDown, TrendingUp, Trophy } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../common/Button";
import { currency } from "../../lib/utils";
import { getProductImageSources } from "../../lib/productImages";

export default function ProductCard({ product, onWishlist }) {
  const imageSources = getProductImageSources(product);
  const [imageIndex, setImageIndex] = useState(0);
  const imageSrc = imageSources[imageIndex] || "/images/product-fallback.svg";

  useEffect(() => {
    setImageIndex(0);
  }, [product.aiImage, product.fallbackImage, product.image]);

  const cheapest = product.lowestPriceDeal || product.comparisons?.[0];
  const bestRated = product.bestRatedDeal || [...(product.comparisons || [])].sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
  const savings = product.savings || 0;
  const prediction = product.pricePrediction;
  const detailPath = `/products/${product.slug}`;

  return (
    <div className="group relative overflow-hidden rounded-[30px] border border-white/70 bg-white/90 p-2 shadow-[0_18px_48px_rgba(15,23,42,0.09)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_28px_80px_rgba(15,23,42,0.16)] dark:border-slate-800 dark:bg-slate-900/90">
      <div className="absolute inset-x-8 top-0 h-20 rounded-b-full bg-gradient-to-r from-brand-500/15 via-sky-400/10 to-brand-500/15 blur-2xl" />
      <div className="relative overflow-hidden rounded-[24px] bg-gradient-to-br from-slate-50 to-white dark:from-slate-900 dark:to-slate-950">
        <Link to={detailPath}>
          <img
            src={imageSrc}
            alt={product.name}
            className="h-56 w-full rounded-[24px] object-contain p-5 transition duration-500 group-hover:scale-[1.04]"
            onError={() => setImageIndex((current) => Math.min(current + 1, imageSources.length - 1))}
          />
        </Link>
        <div className="absolute left-4 top-4 inline-flex items-center gap-2 rounded-full bg-slate-950/80 px-3 py-1 text-xs font-semibold text-white">
          <Sparkles size={14} />
          {product.discountPercentage || 0}% off
        </div>
        <button
          type="button"
          onClick={() => onWishlist?.(product)}
          className="absolute right-4 top-4 rounded-full border border-white/40 bg-white/90 p-3 text-slate-900 shadow-lg transition hover:scale-105 dark:border-slate-700 dark:bg-slate-950/85 dark:text-white"
        >
          <Heart size={16} />
        </button>
      </div>

      <div className="space-y-5 p-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">{product.category}</p>
          <Link to={detailPath} className="block text-xl font-bold text-slate-950 dark:text-white">
            {product.name}
          </Link>
          <div className="flex items-center gap-3 text-sm text-slate-500">
            <span>{product.brand}</span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 font-semibold text-amber-700">
              <Star size={13} fill="currentColor" />
              {product.rating}
            </span>
            <span>{product.reviews || 0} reviews</span>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl bg-brand-50 p-3 dark:bg-brand-900/20">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-700 dark:text-brand-300">Lowest</p>
            <p className="mt-1 text-lg font-bold">{currency(cheapest?.price)}</p>
            <p className="text-xs text-slate-500">{cheapest?.store}</p>
          </div>
          <div className="rounded-2xl bg-slate-100 p-3 dark:bg-slate-800">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-600 dark:text-slate-300">You Save</p>
            <p className="mt-1 text-lg font-bold">{currency(savings)}</p>
            <p className="text-xs text-slate-500">vs highest listing</p>
          </div>
          <div className="rounded-2xl bg-sky-50 p-3 dark:bg-sky-950/20">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-sky-700 dark:text-sky-300">Best Rated</p>
            <p className="mt-1 text-lg font-bold">{bestRated?.store || "Amazon"}</p>
            <p className="text-xs text-slate-500">{bestRated?.rating || product.rating} stars</p>
          </div>
        </div>

        <div className="grid gap-2">
          {(product.comparisons || []).slice(0, 4).map((comparison) => {
            const isLowest = cheapest?.store === comparison.store;

            return (
              <div
                key={`${product.slug}-${comparison.store}`}
                className={`flex items-center justify-between rounded-2xl border px-3 py-3 text-sm transition ${
                  isLowest
                    ? "border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-900/20"
                    : "border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/70"
                }`}
              >
                <div className="flex items-center gap-2">
                  <Store size={14} className="text-slate-500" />
                  <span className="font-medium">{comparison.store}</span>
                  {isLowest ? (
                    <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                      Best
                    </span>
                  ) : null}
                </div>
                <span className="font-bold">{currency(comparison.price)}</span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-between rounded-2xl bg-slate-100 px-4 py-3 dark:bg-slate-800">
          <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
            <Trophy size={15} className="text-brand-600" />
            {cheapest?.store} is the best deal right now
          </div>
          <span className="text-xs font-semibold uppercase tracking-[0.15em] text-slate-500">{product.stock || "In Stock"}</span>
        </div>

        {prediction ? (
          <div
            className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm ${
              prediction.direction === "increase"
                ? "bg-red-50 text-red-700 dark:bg-red-950/30 dark:text-red-200"
                : prediction.direction === "decrease"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-200"
                  : "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            <span className="inline-flex items-center gap-2 font-semibold">
              {prediction.direction === "increase" ? <TrendingUp size={15} /> : <TrendingDown size={15} />}
              {prediction.message}
            </span>
            {prediction.predictedPrice ? <span>{currency(prediction.predictedPrice)}</span> : null}
          </div>
        ) : null}

        {cheapest?.link ? (
          <a href={cheapest.link} target="_blank" rel="noreferrer">
            <Button className="w-full rounded-2xl">Open Live Deal</Button>
          </a>
        ) : (
          <Link to={detailPath}>
          <Button className="w-full rounded-2xl">Compare Full Deal</Button>
          </Link>
        )}
      </div>
    </div>
  );
}
