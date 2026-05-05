import { useEffect, useState } from "react";
import AppShell from "../components/layout/AppShell";
import SectionTitle from "../components/common/SectionTitle";
import Button from "../components/common/Button";
import api from "../api/client";
import { currency } from "../lib/utils";
import { getProductImageSources } from "../lib/productImages";

export default function WishlistPage() {
  const [wishlist, setWishlist] = useState(null);
  const [imageErrors, setImageErrors] = useState({});

  const loadWishlist = async () => {
    const { data } = await api.get("/wishlist");
    setWishlist(data.wishlist);
  };

  useEffect(() => {
    loadWishlist().catch(() => {});
  }, []);

  const removeItem = async (slug) => {
    await api.delete(`/wishlist/${slug}`);
    loadWishlist();
  };

  const toggleAlert = async (slug) => {
    await api.patch(`/wishlist/${slug}/toggle-alert`);
    loadWishlist();
  };

  return (
    <AppShell>
      <div className="section-shell py-12">
        <SectionTitle eyebrow="Wishlist" title="Saved items and alert tracking" />
        <div className="mt-8 grid gap-5">
          {(wishlist?.items || []).map((item) => (
            <div key={item.slug} className="glass-panel flex flex-col gap-5 rounded-[28px] p-5 md:flex-row md:items-center md:justify-between">
              <div className="flex items-center gap-4">
                {(() => {
                  const imageSources = getProductImageSources(item);
                  const currentIndex = imageErrors[item.slug] || 0;

                  return (
                <img
                  src={imageSources[currentIndex] || "/images/product-fallback.svg"}
                  alt={item.name}
                  className="h-20 w-20 rounded-2xl border border-slate-200 bg-white object-contain p-2 dark:border-slate-700 dark:bg-slate-900"
                  onError={() =>
                    setImageErrors((current) => ({
                      ...current,
                      [item.slug]: Math.min(currentIndex + 1, imageSources.length - 1)
                    }))
                  }
                />
                  );
                })()}
                <div>
                  <h3 className="text-lg font-semibold">{item.name}</h3>
                  <p className="text-sm text-slate-500">{item.store} | {currency(item.price)}</p>
                </div>
              </div>
              <div className="flex gap-3">
                <Button variant="secondary" onClick={() => toggleAlert(item.slug)}>
                  {item.notifyOnDrop ? "Disable Alert" : "Enable Alert"}
                </Button>
                <Button variant="ghost" onClick={() => removeItem(item.slug)}>
                  Remove
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
