import { type NextRequest, NextResponse } from "next/server";
import { implantCampaignDates, implantConcerns, implantExtractionTimings } from "@/lib/implant-campaign";
import { IMPLANT_OTP_COOKIE, IMPLANT_OTP_PURPOSE } from "@/lib/implant-otp";
import { isValidPhone, normalizePhone, readVerificationCookie, whatsappNumber } from "@/lib/otp.server";

export async function POST(request: NextRequest) {
  let payload: Record<string, unknown>;
  try {
    payload = await request.json();
    if (!payload || typeof payload !== "object" || Array.isArray(payload)) throw new Error("Invalid payload");
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const name = typeof payload.name === "string" ? payload.name.trim() : "";
  const phone = normalizePhone(typeof payload.mobile === "string" ? payload.mobile : "");
  const date = implantCampaignDates.find((day) => day.value === payload.date);
  const concern = payload.concern === undefined ? "" : payload.concern;
  const extractionTiming = payload.extractionTiming === undefined ? "" : payload.extractionTiming;
  if (!name || name.length > 100 || !isValidPhone(phone) || !date ||
      typeof concern !== "string" || (concern !== "" && !implantConcerns.includes(concern)) ||
      typeof extractionTiming !== "string" || (extractionTiming !== "" && !implantExtractionTimings.includes(extractionTiming))) {
    return NextResponse.json({ error: "Please check your name, mobile number, date and selected details." }, { status: 400 });
  }
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  if (date.value < today) return NextResponse.json({ error: "Please select an available campaign date." }, { status: 400 });
  try {
    const verification = readVerificationCookie(request, IMPLANT_OTP_COOKIE, IMPLANT_OTP_PURPOSE);
    if (!verification || verification.phoneNumber !== phone) {
      return NextResponse.json({ error: "Please verify your mobile number again." }, { status: 401 });
    }
    const baseUrl = process.env.NEXT_PUBLIC_N8N_BASE_URL?.replace(/\/$/, "");
    if (!baseUrl) return NextResponse.json({ error: "Registration is temporarily unavailable. Please try again later." }, { status: 503 });
    const response = await fetch(`${baseUrl}/webhook/free-implant-consultation`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        campaign: "Free Missing Tooth & Implant Consultation",
        branch: "Majiwada",
        date: date.value,
        selectedDateLabel: date.label,
        name,
        mobile: phone,
        country_code: "91",
        phone_number: phone,
        mobile_e164: `+91${phone}`,
        whatsapp_number: whatsappNumber(phone),
        concern,
        extractionTiming,
        phone_verified: true,
        phone_verified_at: new Date(verification.verifiedAt).toISOString(),
        otp_request_id: verification.otpRequestId,
        source: "dantamdentalcare.com/implants-free-consultation",
        submittedAt: new Date().toISOString(),
      }),
      signal: AbortSignal.timeout(15000),
    });
    if (!response.ok) return NextResponse.json({ error: "Could not send your registration. Please try again." }, { status: 502 });
    return NextResponse.json({ ok: true, forwarded: true });
  } catch {
    return NextResponse.json({ error: "Could not confirm your registration. Please try again or contact the clinic." }, { status: 503 });
  }
}
