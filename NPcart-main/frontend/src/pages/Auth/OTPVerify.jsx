import { Mail, Phone, ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import PageShell from "../../components/PageShell.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

export default function OTPVerify() {
  const navigate = useNavigate();
  const { requestOtp, verifyOtp } = useAuth();
  const [channel, setChannel] = useState("email");
  const [identifier, setIdentifier] = useState("");
  const [otp, setOtp] = useState("");
  const [sent, setSent] = useState(false);

  async function send() {
    await requestOtp(channel === "email" ? { email: identifier, channel } : { phone: identifier, channel });
    setSent(true);
  }

  async function verify(e) {
    e.preventDefault();
    const data = await verifyOtp(channel === "email" ? { email: identifier, otp, role: "customer", channel } : { phone: identifier, otp, role: "customer", channel });
    navigate(data.user?.isProfileComplete ? "/" : "/profile");
  }

  return (
    <PageShell title="OTP login" subtitle="Use email OTP for easy demo login. Phone OTP can still be connected later with MSG91 or Twilio.">
      <form onSubmit={verify} className="mx-auto max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-soft">
        <div className="mb-5 flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-teal-50 text-teal-700"><ShieldCheck size={22} /></span>
          <div>
            <h2 className="text-lg font-extrabold text-slate-950">Verify with OTP</h2>
            <p className="text-sm text-slate-500">Email OTP is best for current demo.</p>
          </div>
        </div>
        <div className="mb-4 grid grid-cols-2 gap-2">
          {[
            ["email", "Email", Mail],
            ["phone", "Phone", Phone]
          ].map(([value, label, Icon]) => (
            <button
              className={`rounded-md border px-3 py-2 text-sm font-bold ${channel === value ? "border-teal-600 bg-teal-50 text-teal-800" : "border-slate-200 text-slate-600"}`}
              key={value}
              type="button"
              onClick={() => { setChannel(value); setSent(false); setOtp(""); }}
            >
              <Icon size={15} className="mr-1 inline" /> {label}
            </button>
          ))}
        </div>
        <input
          className="field"
          placeholder={channel === "email" ? "Email address" : "Phone number"}
          type={channel === "email" ? "email" : "tel"}
          value={identifier}
          onChange={(e) => setIdentifier(e.target.value)}
        />
        <button className="btn-secondary mt-4 w-full" type="button" onClick={send}>{sent ? "Resend OTP" : "Send OTP"}</button>
        {sent && <input className="field mt-4" placeholder="6 digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} />}
        {sent && <button className="btn-primary mt-4 w-full">Verify and login</button>}
      </form>
    </PageShell>
  );
}
