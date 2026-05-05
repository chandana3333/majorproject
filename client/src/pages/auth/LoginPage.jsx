import { useState } from "react";
import { GoogleLogin } from "@react-oauth/google";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../../components/layout/AppShell";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import api from "../../api/client";
import { useAuth } from "../../context/AuthContext";

export default function LoginPage() {
  const { persistAuth } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");

  const getErrorMessage = (err) => {
    const fieldErrors = err.response?.data?.errors;
    if (Array.isArray(fieldErrors) && fieldErrors.length) {
      return fieldErrors[0].msg;
    }

    return err.response?.data?.message || "Login failed";
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const { data } = await api.post("/auth/login", form);
      persistAuth(data);
      navigate("/dashboard");
    } catch (err) {
      setError(getErrorMessage(err));
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    const { data } = await api.post("/auth/google", { credential: credentialResponse.credential });
    persistAuth(data);
    navigate("/dashboard");
  };

  return (
    <AppShell>
      <div className="section-shell py-16">
        <div className="mx-auto max-w-xl rounded-[36px] border border-slate-200 bg-white/80 p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900/80">
          <p className="text-sm font-semibold uppercase tracking-[0.25em] text-brand-600">Welcome Back</p>
          <h1 className="mt-3 font-display text-4xl font-bold">Login to your deal hub</h1>
          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <Input label="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <Input label="Password" type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            {error ? <p className="text-sm text-rose-500">{error}</p> : null}
            <Button className="w-full" type="submit">
              Login
            </Button>
          </form>
          <div className="mt-5">
            <GoogleLogin onSuccess={handleGoogleSuccess} onError={() => setError("Google login failed")} />
          </div>
          <div className="mt-6 flex items-center justify-between text-sm">
            <Link to="/forgot-password" className="text-brand-600">
              Forgot password?
            </Link>
            <Link to="/signup" className="text-slate-500">
              Create account
            </Link>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
