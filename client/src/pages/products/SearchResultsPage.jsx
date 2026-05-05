import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import SectionTitle from "../../components/common/SectionTitle";
import LoadingSkeleton from "../../components/common/LoadingSkeleton";
import ProductCard from "../../components/product/ProductCard";
import api from "../../api/client";

export default function SearchResultsPage() {
  const [params] = useSearchParams();
  const [products, setProducts] = useState([]);
  const query = (params.get("q") || "").trim();
  const [loading, setLoading] = useState(Boolean(query));
  const [error, setError] = useState("");

  useEffect(() => {
    if (!query) {
      setProducts([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");
    api
      .get(`/products/search?q=${encodeURIComponent(query)}`)
      .then(({ data }) => setProducts(data.products))
      .catch((err) => {
        setProducts([]);
        setError(err.response?.data?.message || "Live search failed. Please try again.");
      })
      .finally(() => setLoading(false));
  }, [query]);

  const handleWishlist = async (product) => {
    await api.post("/wishlist", {
      product: {
        name: product.name,
        slug: product.slug,
        image: product.image,
        price: product.basePrice || product.comparisons?.[0]?.price,
        store: product.bestStore || product.comparisons?.[0]?.store,
        link: product.comparisons?.[0]?.link
      }
    });
  };

  return (
    <AppShell>
      <div className="section-shell py-12">
        <SectionTitle
          eyebrow="Search"
          title={query ? `Results for "${query}"` : "Search for any product"}
          subtitle={
            query
              ? "Compared across Amazon, Flipkart, Nykaa, and local store pricing."
              : "Try iPhone, rice, shampoo, backpack, cooker, speaker, laptop, and more."
          }
        />
        <div className="mt-8">
          {loading ? (
            <LoadingSkeleton />
          ) : error ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-red-700">
              {error}
            </div>
          ) : !query ? (
            <div className="glass-panel rounded-[28px] p-6 text-sm text-slate-600">
              Enter a product name in the search bar to explore the static evaluator-ready catalog.
            </div>
          ) : products.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {products.map((product) => (
                <ProductCard key={product.slug} product={product} onWishlist={handleWishlist} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-[28px] p-6 text-sm text-slate-600">
              No catalog matches found for "{query}". Try a broader search term.
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
