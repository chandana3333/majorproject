import { useEffect, useState } from "react";
import AppShell from "../components/layout/AppShell";
import SectionTitle from "../components/common/SectionTitle";
import Input from "../components/common/Input";
import Button from "../components/common/Button";
import api from "../api/client";

export default function ProfilePage() {
  const [form, setForm] = useState({ fullName: "", budget: 0, phone: "", city: "" });
  const [message, setMessage] = useState("");

  useEffect(() => {
    api.get("/users/profile").then(({ data }) => {
      setForm({
        fullName: data.user.fullName || "",
        budget: data.user.budget || 0,
        phone: data.user.phone || "",
        city: data.user.city || ""
      });
    });
  }, []);

  const handleSave = async (event) => {
    event.preventDefault();
    await api.put("/users/profile", form);
    setMessage("Profile updated successfully.");
  };

  return (
    <AppShell>
      <div className="section-shell py-12">
        <SectionTitle eyebrow="Profile" title="Preference-driven recommendations" subtitle="Update your profile and budget to improve personalized recommendations." />
        <form className="mt-8 grid gap-5 rounded-[32px] border border-slate-200 bg-white/80 p-6 dark:border-slate-800 dark:bg-slate-900/80 md:grid-cols-2" onSubmit={handleSave}>
          <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
          <Input label="Budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
          <Input label="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
          <Input label="City" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
          <Button className="md:col-span-2" type="submit">Save Changes</Button>
          {message ? <p className="text-sm text-brand-600 md:col-span-2">{message}</p> : null}
        </form>
      </div>
    </AppShell>
  );
}
