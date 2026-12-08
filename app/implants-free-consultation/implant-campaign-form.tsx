"use client";
import { CalendarCheck, CheckCircle2, RotateCcw, Send } from "lucide-react";
import { FormEvent, useState } from "react";
const dates = Array.from({ length: 9 }, (_, index) => {
  const date = new Date(Date.UTC(2027, 0, 22 + index));
  return { value: date.toISOString().slice(0, 10), label: new Intl.DateTimeFormat("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Kolkata" }).format(date) };
});
export function ImplantCampaignForm() {
  const [preview, setPreview] = useState<{ name: string; date: string } | null>(null);
  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const name = String(data.get("name") || "").trim();
    if (!name) {
      const input = event.currentTarget.elements.namedItem("name") as HTMLInputElement;
      input.setCustomValidity("Please enter your name."); input.reportValidity(); return;
    }
    const selectedDate = dates.find((date) => date.value === data.get("date"));
    if (selectedDate) setPreview({ name, date: selectedDate.label });
  }
  return <form className="pedo-campaign-form implant-campaign-form" onSubmit={onSubmit}>
    <div className="pedo-form-header"><div><div className="eyebrow">Reserve your visit</div><h2>Book your free consultation</h2></div><CalendarCheck size={30} /></div>
    <p>Choose your preferred date for an individual appointment at our Majiwada clinic. Appointment timing is subject to confirmation by the team.</p>
    <p className="implant-preview-note">Local preview: no registration is sent and no appointment is booked.</p>
    {preview ? <div className="implant-preview-result" role="status"><CheckCircle2 size={28} /><h3>Registration preview</h3><p>Thank you, {preview.name}. Your preferred date is {preview.date}.</p><p>This is a preview of the form flow. Registration and mobile verification will be connected before launch.</p><button className="button outline" type="button" onClick={() => setPreview(null)}><RotateCcw size={16} />Back to form</button></div> : <>
      <div className="pedo-form-grid">
        <label className="implant-full-field">Preferred date *<select name="date" required defaultValue=""><option value="" disabled>Select preferred date</option>{dates.map((date) => <option key={date.value} value={date.value}>{date.label}</option>)}</select></label>
        <label className="implant-full-field">Your name *<input name="name" autoComplete="name" required maxLength={100} placeholder="Full name" onChange={(event) => event.target.setCustomValidity("")} /></label>
        <label className="implant-full-field">Main concern<select name="concern" defaultValue=""><option value="">Select main concern (optional)</option>{["One missing tooth", "More than one missing tooth", "Difficulty chewing", "Understanding dental implants", "Costs and treatment timeline", "Other concern"].map((concern) => <option key={concern}>{concern}</option>)}</select></label>
        <label className="implant-full-field">When was the tooth removed?<select name="extractionTiming" defaultValue=""><option value="">Select duration (optional)</option>{["Less than 6 months ago", "6–12 months ago", "1–5 years ago", "More than 5 years ago", "Not sure / multiple teeth"].map((duration) => <option key={duration}>{duration}</option>)}</select></label>
        <label className="implant-full-field">Mobile number *<span className="implant-phone-input"><span>+91</span><input name="mobile" type="tel" autoComplete="tel-national" inputMode="numeric" pattern="[6-9][0-9]{9}" maxLength={10} required placeholder="10 digit mobile number" title="Enter a valid 10 digit Indian mobile number" /></span></label>
      </div><button className="button primary" type="submit"><Send size={17} />Preview registration</button><p className="implant-form-footnote">Free consultation only. Any recommended scans or treatment are separate. Registering does not commit you to treatment.</p>
    </>}
  </form>;
}
