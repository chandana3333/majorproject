import { useEffect, useState } from "react";
import { Search, Sparkles, Volume2 } from "lucide-react";
import AppShell from "../../components/layout/AppShell";
import SectionTitle from "../../components/common/SectionTitle";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import ProductCard from "../../components/product/ProductCard";
import StatCard from "../../components/dashboard/StatCard";
import ScannerPanel from "../../components/scanner/ScannerPanel";
import api from "../../api/client";

export default function DashboardPage() {
  const [dashboard, setDashboard] = useState(null);
  const [query, setQuery] = useState("");
  const [scanValue, setScanValue] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [isListening, setIsListening] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const dashboardResponse = await api.get("/dashboard");
      setDashboard(dashboardResponse.data);
    };

    loadData().catch(() => {});
  }, []);

  const handleSearch = async () => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }

    const { data } = await api.get(`/products/search?q=${encodeURIComponent(query)}`);
    setSearchResults(data.products);
  };

  const handleScan = async () => {
    const { data } = await api.post("/products/scan", { barcode: scanValue, imageLabel: scanValue });
    setSearchResults(data.products);
  };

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

  const handleVoiceSearch = () => {
    const SpeechRecognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognitionApi) {
      setVoiceStatus("Voice search is supported in Chrome or Edge on localhost/HTTPS. Please use manual search on this browser.");
      return;
    }

    const engine = new SpeechRecognitionApi();
    engine.lang = "en-IN";
    engine.continuous = false;
    engine.interimResults = false;

    setVoiceStatus("Listening... speak your product name clearly.");
    setIsListening(true);

    engine.onresult = async (event) => {
      const spoken = event.results[0][0].transcript;
      setQuery(spoken);
      setVoiceStatus(`Heard: "${spoken}"`);
      const { data } = await api.get(`/products/search?q=${encodeURIComponent(spoken)}`);
      setSearchResults(data.products);
    };
    engine.onerror = (event) => {
      if (event.error === "not-allowed") {
        setVoiceStatus("Microphone permission was denied. Allow mic access and try again.");
      } else if (event.error === "no-speech") {
        setVoiceStatus("No speech was detected. Try again and speak a little closer to the mic.");
      } else {
        setVoiceStatus(`Voice search failed: ${event.error}`);
      }
      setIsListening(false);
    };
    engine.onend = () => {
      setIsListening(false);
    };
    engine.start();
  };

  return (
    <AppShell>
      <div className="section-shell space-y-12 py-12">
        <SectionTitle
          eyebrow="Dashboard"
          title="Your smart shopping command center"
          subtitle="Search the static catalog, compare marketplace pricing, review recommendations, and manage wishlist alerts."
        />

        <div className="grid gap-5 md:grid-cols-3">
          <StatCard label="Recent Searches" value={dashboard?.stats?.recentSearches || 0} helper="Tracks your latest product queries." />
          <StatCard label="Wishlist Items" value={dashboard?.stats?.wishlistItems || 0} helper="Products saved for later comparison." />
          <StatCard label="Active Price Alerts" value={dashboard?.stats?.monitoredDeals || 0} helper="Wishlist items currently watching for drops." />
        </div>

        <div className="glass-panel rounded-[32px] p-6">
          <div className="grid gap-4 lg:grid-cols-[1fr_auto_auto]">
            <Input label="Search products" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search iPhone, lipstick, headphones..." />
            <Button className="lg:self-end" onClick={handleSearch}>
              <Search size={18} className="mr-2" />
              Search
            </Button>
            <Button className="lg:self-end" variant="secondary" onClick={handleVoiceSearch}>
              <Volume2 size={18} className="mr-2" />
              {isListening ? "Listening..." : "Voice Search"}
            </Button>
          </div>
          {voiceStatus ? <p className="mt-3 text-sm text-slate-600 dark:text-slate-300">{voiceStatus}</p> : null}
        </div>

        <ScannerPanel scanValue={scanValue} setScanValue={setScanValue} onScan={handleScan} />

        <section className="space-y-5">
          <SectionTitle eyebrow="Results" title="Best matches for you" />
          {searchResults.length ? (
            <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
              {searchResults.map((product) => (
                <ProductCard key={product.slug} product={product} onWishlist={handleWishlist} />
              ))}
            </div>
          ) : (
            <div className="glass-panel rounded-[28px] p-6 text-sm text-slate-600">
              Search for any product to compare the curated marketplace catalog.
            </div>
          )}
        </section>

        <section className="space-y-5">
          <SectionTitle
            eyebrow="Recommendations"
            title="Personalized picks"
            action={
              <div className="inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-2 text-sm font-medium text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
                <Sparkles size={16} />
                Smart Suggestions
              </div>
            }
          />
          <div className="grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {(dashboard?.recommendations || []).map((product) => (
              <ProductCard key={product.slug} product={product} onWishlist={handleWishlist} />
            ))}
          </div>
        </section>
      </div>
    </AppShell>
  );
}
