"use client";
import { CalendarCheck, CheckCircle2, RotateCcw, Send } from "lucide-react";
import { FormEvent, useCallback, useRef, useState } from "react";
import { CampaignPhoneOtpField } from "@/components/campaign-phone-otp-field";
import { implantCampaignDates as dates, implantConcerns, implantExtractionTimings } from "@/lib/implant-campaign";
export function ImplantCampaignForm() {
  const [registration, setRegistration] = useState<{ name: string; date: string } | null>(null);
  const submittingRef = useRef(false);
  const [verifiedPhone, setVerifiedPhone] = useState<string | null>(null);
  const [checkingVerification, setCheckingVerification] = useState(false);
  const [verificationError, setVerificationError] = useState("");
  const handleVerifiedPhoneChange = useCallback((phone: string | null) => {
    setVerifiedPhone(phone);
    setVerificationError("");
  }, []);
  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submittingRef.current) return;
    setVerificationError("");
    if (!verifiedPhone) { setVerificationError("Please verify your mobile number first."); return; }
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    if (!name) {
      const input = event.currentTarget.elements.namedItem("name") as HTMLInputElement;
      input.setCustomValidity("Please enter your name."); input.reportValidity(); return;
    }
    const selectedDate = dates.find((date) => date.value === data.get("date"));
    if (!selectedDate) return;
    submittingRef.current = true;
    setCheckingVerification(true);
    try {
      const response = await fetch("/api/implants-free-consultation/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, date: selectedDate.value, mobile: verifiedPhone, concern: String(data.get("concern") || ""), extractionTiming: String(data.get("extractionTiming") || "") }),
      });
      const result = await response.json() as { ok?: boolean; forwarded?: boolean; error?: string };
      if (!response.ok || !result.ok || !result.forwarded) {
        if (response.status === 401) setVerifiedPhone(null);
        setVerificationError(result.error || "Could not send your registration. Please try again.");
        return;
      }
      setRegistration({ name, date: selectedDate.label });
    } catch { setVerificationError("Could not confirm your registration. Please try again or contact the clinic."); }
    finally { setCheckingVerification(false); submittingRef.current = false; }
  }
  return <form className="pedo-campaign-form implant-campaign-form" onSubmit={onSubmit}>
    <div className="pedo-form-header"><div><div className="eyebrow">Reserve your visit</div><h2>Book your free consultation</h2></div><CalendarCheck size={30} /></div>
    <p>Choose your preferred date for an individual appointment at our Majiwada clinic. Appointment timing is subject to confirmation by the team.</p>
    {registration ? <div className="implant-preview-result" role="status"><CheckCircle2 size={28} /><h3>Registration received</h3><p>Thank you, {registration.name}. Your preferred date is {registration.date}.</p><p>Our team will call or WhatsApp you to confirm your appointment at the Majiwada clinic.</p><button className="button outline" type="button" onClick={() => setRegistration(null)}><RotateCcw size={16} />Back to form</button></div> : <>
      <fieldset className="pedo-form-grid implant-registration-fields" disabled={checkingVerification}>
        <label className="implant-full-field">Preferred date *<select name="date" required defaultValue=""><option value="" disabled>Select preferred date</option>{dates.map((date) => <option key={date.value} value={date.value}>{date.label}</option>)}</select></label>
        <label className="implant-full-field">Your name *<input name="name" autoComplete="name" required maxLength={100} placeholder="Full name" onChange={(event) => event.target.setCustomValidity("")} /></label>
        <label className="implant-full-field">Main concern<select name="concern" defaultValue=""><option value="">Select main concern (optional)</option>{implantConcerns.map((concern) => <option key={concern}>{concern}</option>)}</select></label>
        <label className="implant-full-field">When was the tooth removed?<select name="extractionTiming" defaultValue=""><option value="">Select duration (optional)</option>{implantExtractionTimings.map((duration) => <option key={duration}>{duration}</option>)}</select></label>
        <CampaignPhoneOtpField apiBase="/api/implants-free-consultation/otp" onVerifiedPhoneChange={handleVerifiedPhoneChange} disabled={checkingVerification} />
      </fieldset><button className="button primary" type="submit" disabled={!verifiedPhone || checkingVerification}><Send size={17} />{checkingVerification ? "Submitting…" : "Confirm free consultation"}</button>
      {verificationError && <p className="form-status error" role="alert">{verificationError}</p>}
      <p className="implant-form-footnote">Free consultation only. Any recommended scans or treatment are separate. Registering does not commit you to treatment.</p>
    </>}
  </form>;
}
