"use client";
import { CalendarCheck, CheckCircle2, RotateCcw, Send } from "lucide-react";
import { FormEvent, useCallback, useRef, useState } from "react";
import { CampaignPhoneOtpField } from "@/components/campaign-phone-otp-field";
import { SelectPicker } from "@/components/select-picker";
import { implantCampaignDates as dates, implantConcerns, implantExtractionTimings } from "@/lib/implant-campaign";
export function ImplantCampaignForm() {
  const [registration, setRegistration] = useState<{ name: string; date: string } | null>(null);
  const submittingRef = useRef(false);
  const [preferredDate, setPreferredDate] = useState("");
  const [concern, setConcern] = useState("");
  const [extractionTiming, setExtractionTiming] = useState("");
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
    const selectedDate = dates.find((date) => date.value === preferredDate);
    if (!selectedDate) {
      setVerificationError("Please select your preferred appointment date.");
      event.currentTarget.querySelector<HTMLButtonElement>(".implant-date-field .select-picker-trigger")?.focus();
      return;
    }
    submittingRef.current = true;
    setCheckingVerification(true);
    try {
      const response = await fetch("/api/implants-free-consultation/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, date: selectedDate.value, mobile: verifiedPhone, concern, extractionTiming }),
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
        <SelectPicker
          label="Preferred date *"
          value={preferredDate}
          options={[{ value: "", label: "Select preferred date" }, ...dates]}
          onChange={(value) => { setPreferredDate(value); setVerificationError(""); }}
          className="implant-full-field implant-date-field"
        />
        <label className="implant-full-field">Your name *<input name="name" autoComplete="name" required maxLength={100} placeholder="Full name" onChange={(event) => event.target.setCustomValidity("")} /></label>
        <SelectPicker
          label="Main concern"
          value={concern}
          options={[{ value: "", label: "Select main concern (optional)" }, ...implantConcerns.map((value) => ({ value, label: value }))]}
          onChange={setConcern}
          className="implant-full-field"
        />
        <SelectPicker
          label="When was the tooth removed?"
          value={extractionTiming}
          options={[{ value: "", label: "Select duration (optional)" }, ...implantExtractionTimings.map((value) => ({ value, label: value }))]}
          onChange={setExtractionTiming}
          className="implant-full-field"
        />
        <CampaignPhoneOtpField apiBase="/api/implants-free-consultation/otp" onVerifiedPhoneChange={handleVerifiedPhoneChange} disabled={checkingVerification} />
      </fieldset><button className="button primary" type="submit" disabled={!verifiedPhone || checkingVerification}><Send size={17} />{checkingVerification ? "Submitting…" : "Confirm free consultation"}</button>
      {verificationError && <p className="form-status error" role="alert">{verificationError}</p>}
      <p className="implant-form-footnote">Free consultation only. Any recommended scans or treatment are separate. Registering does not commit you to treatment.</p>
    </>}
  </form>;
}
