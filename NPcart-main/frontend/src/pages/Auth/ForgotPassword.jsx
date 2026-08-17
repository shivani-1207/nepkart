import { KeyRound, MailCheck } from "lucide-react";
import { useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../../api/client.js";
import PageShell from "../../components/PageShell.jsx";

export default function ForgotPassword() {
  const [step, setStep] = useState("request");
  const [form, setForm] = useState({ email: "", otp: "", password: "", confirmPassword: "" });
  const [loading, setLoading] = useState(false);

  async function requestOtp(e) {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post("/auth/forgot-password", { email: form.email });
      toast.success(data.devOtp ? `Reset OTP sent. Dev OTP: ${data.devOtp}` : "Reset OTP sent to email");
      setStep("reset");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  async function resetPassword(e) {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }

    setLoading(true);
    try {
      await api.post("/auth/reset-password", {
        email: form.email,
        otp: form.otp,
        password: form.password
      });
      toast.success("Password reset successfully");
      setStep("done");
    } catch (error) {
      toast.error(error.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <PageShell title="Reset password" subtitle="Enter your registered email. Nepkart will send a reset OTP.">
      {step === "request" && (
        <form onSubmit={requestOtp} className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
          <div className="mb-5 flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-teal-50 text-teal-700"><MailCheck size={22} /></span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Get reset OTP</h2>
              <p className="text-sm text-slate-500">We will send it to your registered email.</p>
            </div>
          </div>
          <input
            className="field"
            required
            type="email"
            placeholder="Registered email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value.trim() })}
          />
          <button className="btn-primary mt-4 w-full" disabled={loading}>{loading ? "Sending OTP..." : "Send reset OTP"}</button>
          <Link className="mt-4 block text-center text-sm font-bold text-teal-700" to="/login">Back to login</Link>
        </form>
      )}

      {step === "reset" && (
        <form onSubmit={resetPassword} className="mx-auto max-w-md space-y-4 rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-teal-50 text-teal-700"><KeyRound size={22} /></span>
            <div>
              <h2 className="text-lg font-extrabold text-slate-950">Set new password</h2>
              <p className="text-sm text-slate-500">Enter OTP from email.</p>
            </div>
          </div>
          <input className="field" value={form.email} disabled />
          <input className="field" required placeholder="6 digit OTP" value={form.otp} onChange={(e) => setForm({ ...form, otp: e.target.value })} />
          <input className="field" required type="password" placeholder="New password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          <input className="field" required type="password" placeholder="Confirm password" value={form.confirmPassword} onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })} />
          <button className="btn-primary w-full" disabled={loading}>{loading ? "Resetting..." : "Reset password"}</button>
          <button className="btn-secondary w-full" type="button" onClick={() => setStep("request")}>Use another email</button>
        </form>
      )}

      {step === "done" && (
        <div className="mx-auto max-w-md space-y-4 rounded-lg border border-slate-200 bg-white p-6 text-center shadow-soft">
          <h2 className="text-xl font-bold text-slate-950">Password changed</h2>
          <p className="text-sm text-slate-600">You can now login with your new password.</p>
          <Link className="btn-primary w-full" to="/login">Go to login</Link>
        </div>
      )}
    </PageShell>
  );
}
