"use client";

import { CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import { useEffect, useId, useState } from "react";

export function CampaignPhoneOtpField({ apiBase, onVerifiedPhoneChange, disabled = false }: {
  apiBase: string;
  onVerifiedPhoneChange: (phone: string | null) => void;
  disabled?: boolean;
}) {
  const id = useId();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [state, setState] = useState<"idle" | "sent" | "verified">("idle");
  const [busy, setBusy] = useState<"checking" | "sending" | "verifying" | null>("checking");
  const [cooldown, setCooldown] = useState(0);
  const [message, setMessage] = useState("");
  const locked = disabled || busy !== null;
  const phoneIsValid = /^\d{10}$/.test(phone);

  useEffect(() => {
    let cancelled = false;
    async function restoreVerification() {
      try {
        const response = await fetch(`${apiBase}/verify`, { cache: "no-store" });
        const data = await response.json() as { ok?: boolean; phone?: string | null };
        if (!cancelled && response.ok && data.ok && data.phone && /^\d{10}$/.test(data.phone)) {
          setPhone(data.phone);
          setState("verified");
          onVerifiedPhoneChange(data.phone);
        }
      } catch { /* A fresh verification remains available if the status check fails. */ }
      finally { if (!cancelled) setBusy(null); }
    }
    void restoreVerification();
    return () => { cancelled = true; };
  }, [apiBase, onVerifiedPhoneChange]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = window.setTimeout(() => setCooldown((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [cooldown]);

  function changePhone(value: string) {
    setPhone(value.replace(/\D/g, "").slice(0, 10));
    setOtp("");
    setState("idle");
    setMessage("");
    onVerifiedPhoneChange(null);
  }

  async function sendOtp() {
    if (locked || !phoneIsValid || cooldown > 0) return;
    setBusy("sending");
    setMessage("");
    try {
      const response = await fetch(`${apiBase}/send`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone }) });
      const data = await response.json() as { ok?: boolean; error?: string; cooldownSeconds?: number };
      if (data.cooldownSeconds) setCooldown(data.cooldownSeconds);
      if (!response.ok || !data.ok) { setMessage(data.error || "Could not send OTP. Please try again."); return; }
      setState("sent");
      setOtp("");
      setCooldown(data.cooldownSeconds || 60);
      setMessage("OTP sent on WhatsApp.");
    } catch { setMessage("Could not send OTP. Please try again."); }
    finally { setBusy(null); }
  }

  async function verifyOtp() {
    if (locked || !phoneIsValid || !/^\d{6}$/.test(otp)) return;
    setBusy("verifying");
    setMessage("");
    try {
      const response = await fetch(`${apiBase}/verify`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ phone, otp }) });
      const data = await response.json() as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) { setMessage(data.error || "Could not verify OTP. Please try again."); return; }
      setState("verified");
      setOtp("");
      setMessage("Mobile number verified.");
      onVerifiedPhoneChange(phone);
    } catch { setMessage("Could not verify OTP. Please try again."); }
    finally { setBusy(null); }
  }

  return <div className="pedo-phone-otp-field" aria-busy={busy !== null}>
    <label className="pedo-phone-label" htmlFor={`${id}-phone`}>Mobile number *</label>
    <div className={`pedo-phone-row ${state === "verified" ? "verified" : ""}`}>
      <span className="pedo-phone-prefix" aria-label="India country code">+91</span>
      <input id={`${id}-phone`} type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} placeholder="10 digit number" value={phone} required disabled={locked || state === "verified"} onChange={(event) => changePhone(event.target.value)} aria-describedby={`${id}-message`} />
      {state === "verified" ? <button type="button" className="pedo-otp-action verified" disabled={locked} onClick={() => changePhone("")}><RotateCcw size={15} />Change</button> :
        <button type="button" className="pedo-otp-action" disabled={locked || !phoneIsValid || cooldown > 0} onClick={sendOtp}>
          {busy === "sending" && <Loader2 size={15} className="implant-otp-spinner" />}
          {busy === "checking" ? "Checking…" : busy === "sending" ? "Sending…" : cooldown > 0 ? `${cooldown}s` : state === "sent" ? "Resend OTP" : "Send OTP"}
        </button>}
    </div>
    {state === "sent" && <div className="pedo-otp-row">
      <input aria-label="6 digit OTP" autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} placeholder="6 digit OTP" value={otp} disabled={locked} onChange={(event) => setOtp(event.target.value.replace(/\D/g, "").slice(0, 6))} />
      <button type="button" className="pedo-otp-action" onClick={verifyOtp} disabled={locked || !/^\d{6}$/.test(otp)}>{busy === "verifying" && <Loader2 size={15} className="implant-otp-spinner" />}{busy === "verifying" ? "Verifying…" : "Verify"}</button>
    </div>}
    {state === "verified" && <span className="pedo-otp-success"><CheckCircle2 size={15} />Verified for WhatsApp: +91 {phone}</span>}
    <span id={`${id}-message`} role="status" className={`pedo-otp-message ${state === "verified" ? "success" : ""}`}>{message}</span>
  </div>;
}
