import { useState } from "react";
import AppShell from "../../components/layout/AppShell";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import api from "../../api/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    const { data } = await api.post("/auth/forgot-password", { email });
    setMessage(data.message);
  };

  return (
    <AppShell>
      <div className="section-shell py-16">
        <div className="mx-auto max-w-xl rounded-[36px] border border-slate-200 bg-white/80 p-8 shadow-xl dark:border-slate-800 dark:bg-slate-900/80">
          <h1 className="font-display text-4xl font-bold">Forgot password</h1>
          <p className="mt-3 text-sm text-slate-500">Enter your email to trigger the reset flow placeholder and later connect a real email provider.</p>
          <form className="mt-8 space-y-5" onSubmit={handleSubmit}>
            <Input label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Button className="w-full" type="submit">
              Send Reset Link
            </Button>
          </form>
          {message ? <p className="mt-4 text-sm text-brand-600">{message}</p> : null}
        </div>
      </div>
    </AppShell>
  );
}
