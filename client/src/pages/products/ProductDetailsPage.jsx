import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BadgeIndianRupee, ShieldCheck, Star, Trophy } from "lucide-react";
import AppShell from "../../components/layout/AppShell";
import Button from "../../components/common/Button";
import SectionTitle from "../../components/common/SectionTitle";
import ProductCard from "../../components/product/ProductCard";
import api from "../../api/client";
import { currency } from "../../lib/utils";
import { getProductImageSources } from "../../lib/productImages";

export default function ProductDetailsPage() {
  const { slug } = useParams();
  const [payload, setPayload] = useState(null);
  const [imageSrc, setImageSrc] = useState("/images/product-fallback.svg");

  useEffect(() => {
    api.get(`/products/${slug}`).then(({ data }) => {
      setPayload(data);
      setImageSrc(data.product?.image || data.product?.aiImage || "/images/product-fallback.svg");
    });
  }, [slug]);

  if (!payload) {
    return (
      <AppShell>
        <div className="section-shell py-20">Loading product details...</div>
      </AppShell>
    );
  }

  const { product, recommendations } = payload;
  const imageSources = getProductImageSources(product);

  const handleWishlist = async () => {
    await api.post("/wishlist", {
      product: {
        name: product.name,
        slug: product.slug,
        image: product.image,
        price: product.basePrice,
        store: product.bestStore || product.comparisons?.[0]?.store,
        link: product.comparisons?.[0]?.link
      }
    });
  };

  return (
    <AppShell>
      <div className="section-shell space-y-12 py-12">
        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <img
            src={imageSrc || imageSources[0]}
            alt={product.name}
            className="h-full max-h-[520px] w-full rounded-[36px] border border-slate-200 bg-white object-contain p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900"
            onError={() => {
              const currentIndex = imageSources.indexOf(imageSrc);
              const nextIndex = currentIndex >= 0 ? currentIndex + 1 : 1;
              setImageSrc(imageSources[nextIndex] || "/images/product-fallback.svg");
            }}
          />

          <div className="space-y-6">
            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">{product.category}</p>
              <h1 className="font-display text-5xl font-bold">{product.name}</h1>
              <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
                <span>{product.brand}</span>
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 font-semibold text-amber-700">
                  <Star size={14} fill="currentColor" />
                  {product.rating}
                </span>
                <span>{product.reviews || 0} reviews</span>
                <span className="rounded-full bg-slate-100 px-3 py-1 dark:bg-slate-800">{product.stock}</span>
              </div>
            </div>

            <p className="text-lg text-slate-600 dark:text-slate-300">{product.description}</p>

            <div className="grid gap-4 md:grid-cols-3">
              <div className="glass-panel rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-600">Lowest Price</p>
                <h2 className="mt-2 text-3xl font-bold">{currency(product.basePrice)}</h2>
                <p className="mt-1 text-sm text-slate-500">{product.lowestPriceDeal?.store}</p>
              </div>
              <div className="glass-panel rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-600">You Save</p>
                <h2 className="mt-2 text-3xl font-bold">{currency(product.savings || 0)}</h2>
                <p className="mt-1 text-sm text-slate-500">Compared to the highest listing</p>
              </div>
              <div className="glass-panel rounded-[24px] p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.15em] text-brand-600">Best Rated Deal</p>
                <h2 className="mt-2 text-xl font-bold">{product.bestRatedDeal?.store}</h2>
                <p className="mt-1 text-sm text-slate-500">{product.bestRatedDeal?.rating} stars</p>
              </div>
            </div>

            <div className="glass-panel rounded-[28px] p-5">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm text-slate-500">Marketplace comparison</p>
                  <h2 className="mt-1 text-3xl font-bold">Best online price: {currency(product.basePrice)}</h2>
                </div>
                <div className="rounded-full bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-700 dark:bg-brand-900/20 dark:text-brand-200">
                  {product.discountPercentage || 0}% off
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {product.comparisons.map((comparison) => {
                  const isLowest = product.lowestPriceDeal?.store === comparison.store;
                  const isBestRated = product.bestRatedDeal?.store === comparison.store;

                  return (
                    <a
                      key={comparison.store}
                      href={comparison.link}
                      target="_blank"
                      rel="noreferrer"
                      className={`rounded-2xl border px-4 py-4 transition ${
                        isLowest
                          ? "border-brand-200 bg-brand-50 dark:border-brand-800 dark:bg-brand-900/20"
                          : "border-slate-200 bg-slate-50 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-4">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="font-semibold">{comparison.store}</p>
                            {isLowest ? (
                              <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                                Lowest Price
                              </span>
                            ) : null}
                            {isBestRated ? (
                              <span className="rounded-full bg-amber-500 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.15em] text-white">
                                Best Rated
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-sm text-slate-500">{comparison.discount}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">{currency(comparison.price)}</p>
                          <p className="text-sm text-slate-500">{comparison.rating} stars</p>
                        </div>
                      </div>
                    </a>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link to="/wishlist">
                <Button onClick={handleWishlist}>Add to Wishlist</Button>
              </Link>
              <Button variant="secondary">Track Price Drop</Button>
            </div>
          </div>
        </div>

        <section className="grid gap-4 md:grid-cols-3">
          <div className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center gap-3">
              <BadgeIndianRupee size={18} className="text-brand-600" />
              <div>
                <p className="font-semibold">Savings-first comparison</p>
                <p className="text-sm text-slate-500">Lowest price is highlighted automatically across all supported stores.</p>
              </div>
            </div>
          </div>
          <div className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center gap-3">
              <Trophy size={18} className="text-amber-500" />
              <div>
                <p className="font-semibold">Best rated deal</p>
                <p className="text-sm text-slate-500">Evaluator-friendly comparison between cheapest and highest-rated options.</p>
              </div>
            </div>
          </div>
          <div className="glass-panel rounded-[26px] p-5">
            <div className="flex items-center gap-3">
              <ShieldCheck size={18} className="text-sky-500" />
              <div>
                <p className="font-semibold">Stable Phase-2 catalog</p>
                <p className="text-sm text-slate-500">No unstable scraping dependency for demo-critical product search flows.</p>
              </div>
            </div>
          </div>
        </section>

        <section className="space-y-5">
          <SectionTitle eyebrow="Features" title="Why this product stands out" />
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {product.features?.map((feature) => (
              <div key={feature} className="glass-panel rounded-[24px] p-5 text-sm font-medium">
                {feature}
              </div>
            ))}
          </div>
        </section>

        <section className="space-y-5">
          <SectionTitle eyebrow="Recommended" title="You may also like" />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-4">
            {recommendations.map((item) => (
              <ProductCard key={item.slug} product={item} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
