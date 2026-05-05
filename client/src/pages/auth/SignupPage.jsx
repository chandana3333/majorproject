import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export default function SignupPage() {
  const { persistAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ fullName: "", email: "", password: "", budget: 50000 });
  const [error, setError] = useState("");

  const getErrorMessage = (err) => {
    const fieldErrors = err.response?.data?.errors;
    if (Array.isArray(fieldErrors) && fieldErrors.length) {
      return fieldErrors[0].msg;
    }

    return err.response?.data?.message || "Signup failed";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth/signup", form);
      persistAuth(data);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  return (
    <AppShell>
      <div className="section-shell py-16">
        <div className="mx-auto max-w-2xl rounded-[36px] border border-slate-200 bg-white/80 p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">Create Account</p>
          <h1 className="mt-3 font-display text-4xl font-bold">Build your personal shopping cockpit</h1>
          <form className="mt-8 grid gap-5 md:grid-cols-2" onSubmit={handleSubmit}>
            <Input label="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            <Input label="Budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: Number(e.target.value) })} />
            {error ? <p className="text-sm text-rose-500 md:col-span-2">{error}</p> : null}
            <Button className="md:col-span-2" type="submit">
              Create My Account
            </Button>
          </form>
          <p className="mt-6 text-sm text-slate-500">
            Already have an account? <Link to="/login" className="text-brand-600">Login</Link>
          </p>
        </div>
      </div>
    </AppShell>
  );
}
