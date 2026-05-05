import { ArrowRight, Mic, ScanLine, ShieldCheck, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import AppShell from "../components/layout/AppShell";
import Footer from "../components/layout/Footer";
import Button from "../components/common/Button";
import SectionTitle from "../components/common/SectionTitle";

const features = [
  { title: "Static smart comparison", description: "Search a stable evaluator-ready catalog and compare prices from Amazon, Flipkart, Nykaa, and local stores.", icon: Sparkles },
  { title: "Scanner-assisted lookup", description: "Use barcode or image-assisted input to jump into the best matching product results quickly.", icon: ScanLine },
  { title: "Secure personalization", description: "Keep protected accounts, budgets, search history, and wishlist alerts in one clean workflow.", icon: ShieldCheck },
  { title: "Voice-ready discovery", description: "Use browser voice input for faster product search during demos and placements.", icon: Mic }
];

export default function HomePage() {
  return (
    <AppShell>
      <section className="section-shell py-16 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
          <div>
            <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mb-4 text-sm font-semibold uppercase tracking-[0.3em] text-brand-600">
              Phase-2 Smart Commerce
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="font-display text-5xl font-extrabold leading-tight text-slate-950 dark:text-white sm:text-6xl"
            >
              Polished product comparison without flaky scraping.
            </motion.h1>
            <p className="mt-6 max-w-2xl text-lg text-slate-600 dark:text-slate-300">
              Smart Shopping Assistant now uses a stable curated product catalog so evaluators can explore dependable search,
              price comparison, recommendations, and scanning flows with a premium startup-style interface.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link to="/signup">
                <Button className="shadow-glow">
                  Launch App
                  <ArrowRight size={18} className="ml-2" />
                </Button>
              </Link>
              <Link to="/dashboard">
                <Button variant="secondary">View Dashboard</Button>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="glass-panel premium-surface animate-floaty rounded-[36px] p-6 shadow-2xl shadow-brand-500/10">
              <div className="grid gap-4">
                <div className="rounded-[28px] bg-slate-950 p-5 text-white">
                  <p className="text-sm text-slate-300">Best Deal Snapshot</p>
                  <h3 className="mt-2 text-2xl font-bold">iPhone 15</h3>
                  <div className="mt-4 grid gap-3">
                    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                      <span>Local Store</span>
                      <span className="font-semibold">₹69,890</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                      <span>Flipkart</span>
                      <span className="font-semibold">₹70,499</span>
                    </div>
                    <div className="flex items-center justify-between rounded-2xl bg-white/10 px-4 py-3">
                      <span>Amazon</span>
                      <span className="font-semibold">₹71,999</span>
                    </div>
                  </div>
                </div>
                <div className="grid gap-4 md:grid-cols-2">
                  <div className="rounded-[28px] bg-white p-5 dark:bg-slate-900">
                    <p className="text-sm text-slate-500">Savings Insight</p>
                    <h4 className="mt-2 text-xl font-bold">Save ₹2,109</h4>
                    <p className="mt-2 text-sm text-slate-500">Lowest-price highlighting and best-rated guidance appear instantly.</p>
                  </div>
                  <div className="rounded-[28px] bg-brand-600 p-5 text-white">
                    <p className="text-sm text-brand-100">Stable Demo Mode</p>
                    <h4 className="mt-2 text-xl font-bold">Curated 29-product catalog</h4>
                    <p className="mt-2 text-sm text-brand-100">Reliable evaluator experience across electronics, beauty, grocery, fashion, and home essentials.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section-shell py-16">
        <SectionTitle
          eyebrow="Features"
          title="Everything a smart shopper needs"
          subtitle="Built to feel polished in demos while keeping the existing full-stack structure intact."
        />
        <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {features.map(({ title, description, icon: Icon }) => (
            <div key={title} className="glass-panel rounded-[28px] p-6 transition duration-300 hover:-translate-y-1">
              <div className="w-fit rounded-2xl bg-brand-100 p-3 text-brand-700 dark:bg-brand-900/30 dark:text-brand-200">
                <Icon size={20} />
              </div>
              <h3 className="mt-5 text-xl font-semibold">{title}</h3>
              <p className="mt-3 text-sm text-slate-500">{description}</p>
            </div>
          ))}
        </div>
      </section>
      <Footer />
    </AppShell>
  );
}
