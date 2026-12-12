import type { Metadata } from "next";
import { ArrowRight, Calendar, Check, Clock, MapPin, MessageCircle, ShieldCheck, Utensils } from "lucide-react";
import Link from "next/link";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { OpeninaryImage } from "@/components/openinary-image";
import { consultants, locations, site, team } from "@/lib/site";
import { ImplantCampaignForm } from "./implant-campaign-form";
import "../pedo-dentist-free-consultation/pedo-dentist-campaign.css";
import "./implant-campaign.css";

const dates = "22–30 January 2027";
const dentistBios: Record<string, string> = {
  "Dr. Krushnakumar Modi": "Practising advanced implantology since 2014, with experience in dental implants and full-mouth restorations.",
  "Dr. Danesh Nair": "Supports specialist treatment planning, with a focus on gum care, periodontal surgery and oral rehabilitation.",
};
const campaignDentists = [...team, ...consultants].filter((doctor) => doctor.name in dentistBios);
const address = "2nd floor (P3), I-Wing Retail, Rustomjee Azziano, near Rustomjee Cambridge School, Majiwada, Thane (W) - 400 601.";
const mapLink = locations.find((location) => location.slug === "majiwada")?.mapLink || site.mapLink;
const campaignDescription = "Still chewing with a missing tooth? Book a free individual dentist consultation at Dantam Dental Care, Majiwada, from 22–30 January 2027.";
const campaignSocialImage = "https://media.goodtimesco.in/t/w_1200,h_630,c_fill,q_82,f_jpg/dantam-dental-care/Hyper-Realistic-Jaw-with-Missing-Molar.png";
export const metadata: Metadata = {
  title: "Free Missing Tooth & Implant Consultation in Majiwada",
  description: campaignDescription,
  alternates: { canonical: "/implants-free-consultation" },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Still chewing with a missing tooth? | Free Implant Consultation",
    description: campaignDescription,
    url: "https://dantamdentalcare.com/implants-free-consultation",
    siteName: site.name,
    locale: "en_IN",
    type: "website",
    images: [{
      url: campaignSocialImage,
      width: 1200,
      height: 630,
      type: "image/jpeg",
      alt: "Realistic illustration of a jaw with a missing molar",
    }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Still chewing with a missing tooth? | Free Implant Consultation",
    description: campaignDescription,
    images: [campaignSocialImage],
  },
};
const concerns = [
  [Clock, "Tooth removed a while ago?", "Whether it has been months or years, start by understanding your options today."],
  [Utensils, "Chewing mostly on one side?", "Tell the dentist how you eat and what feels different since the extraction."],
  [ShieldCheck, "Food getting stuck near the gap?", "Discuss the discomfort and ask how to care for the area."],
  [MessageCircle, "Missing a back tooth?", "Even if the gap does not show when you smile, you can ask whether it needs attention."],
  [Calendar, "Unsure about implant costs?", "Ask what treatment may involve, how long it may take and what affects the cost."],
  [MessageCircle, "Worried about the procedure?", "Bring your questions about discomfort, recovery and the steps involved."],
] as const;
const awarenessPoints = ["Discuss changes in your chewing habits", "Understand care around the missing tooth", "Explore tooth replacement options", "Ask whether an implant could suit you", "Understand any further assessment needed", "Make an informed decision at your pace"];
const audience = ["You have one or more missing teeth", "You had a tooth removed and left the gap as it is", "You have been postponing tooth replacement", "You have changed how you chew or what you eat", "You want to understand implants before deciding", "You want to discuss replacement options with a dentist"];
const steps = ["Discuss when the tooth was removed and any concerns you have", "The dentist examines your teeth, gums and the missing-tooth area", "Understand the replacement options relevant to your situation", "Discuss whether scans or further assessment are needed", "Ask about the process, likely timeline and costs", "Leave with clear next steps and time to decide"];
const whyDantam = [
  ["Majiwada only", "Visit Dantam Dental Care, Majiwada for this campaign"],
  ["Free consultation", `Individual dentist appointments during ${dates}`],
  ["Personal guidance", "Discuss your missing tooth, eating habits and concerns"],
  ["Understand your options", "Ask about implants and other tooth replacement options"],
  ["Clear next steps", "Understand any recommended assessment before deciding"],
];
const faqs = [
  ["Is the consultation really free?", "Yes. Your individual appointment with the dentist is free during the campaign dates. The free offer covers the consultation. Any recommended scans, tests or treatment are separate, and costs will be explained before you decide."],
  ["Can I attend if my tooth was removed years ago?", "Yes. You can attend even if the gap has been there for a long time. The dentist will assess your situation and explain whether further checks are needed to understand your options."],
  ["Does everyone with a missing tooth need an implant?", "This consultation is a chance to ask that question. The dentist will discuss the options relevant to you. Implant suitability needs an individual assessment and may require scans or further checks."],
  ["Can I ask about the cost and treatment timeline?", "Yes. Bring your questions about the steps, recovery, timing and costs. A personalised treatment plan or final estimate may require further assessment."],
  ["Am I committing to treatment by registering?", "No. Registering is for a free consultation. You can understand your options, ask questions and take time to decide about any treatment."],
  ["Who can register?", "Adults with missing teeth, or questions about tooth replacement, can register. You do not need to have already decided on an implant."],
  ["Where and when is the campaign available?", `This campaign is available only at Dantam Dental Care, Majiwada, from ${dates}. Your preferred appointment date is subject to confirmation by the clinic.`],
];
function Actions({ light = false }: { light?: boolean }) {
  return <div className="hero-actions pedo-hero-actions"><Link className="button primary" href="#book-free-slot"><Calendar size={17} />Book my free consultation</Link><a className={`button outline ${light ? "light" : ""}`} href={site.whatsapp.href} target="_blank" rel="noreferrer">WhatsApp us<ArrowRight size={17} /></a></div>;
}
export default function ImplantsFreeConsultationPage() {
  return <>
    <Breadcrumbs items={[{ label: "Home", href: "/" }, { label: "Free Implant Consultation", href: "/implants-free-consultation" }]} />
    <section className="pedo-campaign-hero"><div className="container pedo-hero-single"><div className="pedo-hero-copy">
      <div className="eyebrow">Free missing tooth &amp; implant consultation</div><h1 className="implant-campaign-headline">Still chewing with a missing tooth?</h1>
      <p className="lead">Book a free individual consultation to understand your tooth replacement options and ask whether a dental implant could suit you.</p>
      <div className="pedo-hero-location-details"><p className="pedo-hero-date"><Clock size={16} /><span>{dates}</span></p><p className="pedo-hero-address"><span>{address}</span><a href={mapLink} target="_blank" rel="noreferrer" aria-label="Open Majiwada clinic on Google Maps"><MapPin size={16} /></a></p></div><Actions />
    </div></div></section>
    <section className="section"><div className="container pedo-registration-module implant-registration-module">
      <div className="pedo-promise-card"><div className="eyebrow">The promise</div><div className="pedo-promise-image implant-image-placeholder">
        <OpeninaryImage
          src="/images/Hyper-Realistic-Jaw-with-Missing-Molar.png"
          alt="Realistic illustration of a jaw with a missing molar"
          fill
          sizes="(max-width: 900px) 100vw, 48vw"
          style={{ objectFit: "cover" }}
        />
      </div>
        <h2>You’ve adjusted to the gap. Understand your options.</h2><p>After a tooth is removed, life gets busy. You may get used to the gap, chew differently or keep putting off the next appointment. This consultation gives you time with a dentist to discuss your missing tooth, understand your options and get answers to your questions.</p>
        <div className="pedo-promise-points">{["Free individual consultation", "Time for your questions", "Understand replacement options", "Clear next steps, no pressure"].map((point) => <span key={point}><Check size={17} />{point}</span>)}</div>
      </div><div className="pedo-form-container" id="book-free-slot"><ImplantCampaignForm /></div>
    </div></section>
    <section className="section section-muted"><div className="container"><div className="section-heading-narrow"><div className="eyebrow">Sound familiar?</div><h2 className="section-title">What would you like to ask?</h2></div><div className="pedo-concern-grid">{concerns.map(([Icon, title, desc]) => <article className="pedo-concern-card" key={title}><Icon size={24} /><h3>{title}</h3><p>{desc}</p></article>)}</div></div></section>
    <section className="section"><div className="container pedo-info-grid"><div><div className="eyebrow">Awareness first</div><h2 className="section-title">A missing tooth deserves attention—even when you’ve got used to it.</h2><p>You do not need to have all the answers before visiting. Talk to the dentist about how long the gap has been there, how you chew and what concerns you. An individual assessment is the starting point for understanding whether replacement is appropriate and what it could involve.</p></div><div className="pedo-feature-grid implant-awareness-points">{awarenessPoints.map((point) => <div key={point}><Check size={18} /><span>{point}</span></div>)}</div></div></section>
    <section className="section section-muted"><div className="container"><div className="section-heading-narrow"><div className="eyebrow">Who should attend?</div><h2 className="section-title">For anyone who has been living with a missing tooth.</h2></div><div className="pedo-audience-grid">{audience.map((point) => <article className="pedo-audience-card" key={point}><Check size={18} /><p>{point}</p></article>)}</div></div></section>
    <section className="section"><div className="container pedo-consultation-grid"><div><div className="eyebrow">What happens during the visit?</div><h2 className="section-title">One appointment. Your questions. Clear guidance.</h2><p>This is an individual appointment with the dentist, giving you space to understand your missing tooth and discuss the next steps at your pace.</p></div><ol className="pedo-step-list">{steps.map((step, index) => <li key={step}><span>{index + 1}</span><p>{step}</p></li>)}</ol></div></section>
    <section className="section section-muted" aria-labelledby="implant-dentists-heading">
      <div className="container">
        <div className="section-heading-narrow">
          <div className="eyebrow">Our dentists</div>
          <h2 className="section-title" id="implant-dentists-heading">Meet our implant care team</h2>
        </div>
        <div className="implant-dentist-grid">
          {campaignDentists.map((doctor) => (
            <article className="implant-dentist-card" key={doctor.name}>
              <div className="implant-dentist-portrait">
                <OpeninaryImage
                  src={doctor.image}
                  alt={doctor.name}
                  fill
                  sizes="(max-width: 760px) 100vw, 160px"
                />
              </div>
              <div className="implant-dentist-copy">
                <h3>{doctor.name}</h3>
                <strong>{doctor.role}</strong>
                <p>{dentistBios[doctor.name]}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
    <section className="section pedo-why-dantam-section"><div className="container pedo-why-dantam-grid"><div className="pedo-why-dantam-copy"><div className="eyebrow">Why Dantam?</div><h2 className="section-title">Missing tooth guidance at Dantam Dental Care, Majiwada.</h2><p>{address}</p><a className="button outline light" href={mapLink} target="_blank" rel="noreferrer"><MapPin size={17} />Open map</a></div><div className="pedo-why-dantam-points">{whyDantam.map(([label, detail]) => <div key={label}><ShieldCheck size={19} /><strong>{label}</strong><span>{detail}</span></div>)}</div></div></section>
    <section className="section"><div className="container pedo-faq-section-grid"><div><div className="eyebrow">Common questions</div><h2 className="section-title">Before you register</h2></div><div className="pedo-faq-list">{faqs.map(([q, a]) => <details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div></div></section>
    <section className="section pedo-final-cta"><div className="container"><div className="pedo-final-card"><h2>Been putting off that missing tooth?</h2><p>Start with a conversation. Book a free individual dentist consultation at Dantam Dental Care, Majiwada, from {dates}.</p><Actions light /></div></div></section>
  </>;
}
