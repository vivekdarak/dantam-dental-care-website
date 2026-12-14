import { type NextRequest, NextResponse } from "next/server";
import {
  clientIp, createVerificationCookieValue, generateOtp, hashForAudit, hashOtp,
  isValidPhone, normalizePhone, OTP_COUNTRY_CODE, OTP_DAILY_LIMIT, OTP_RESEND_SECONDS,
  OTP_TTL_MINUTES, readVerificationCookie, setVerificationCookie, whatsappNumber,
} from "@/lib/otp.server";
import { getLatestOtpRequest, getOtpRequestStats, incrementOtpAttempt, insertOtpRequest, markOtpVerified } from "@/lib/pedo-registrations-db";

type CampaignOtpConfig = { purpose: string; cookieName: string; source: string; event: string };
const failure = (error: string, status = 400, extra = {}) => NextResponse.json({ ok: false, error, ...extra }, { status });

export function campaignOtpHandlers(config: CampaignOtpConfig) {
  return {
    async send(request: Request) {
      let payload: { phone?: unknown };
      try { payload = await request.json(); } catch { return failure("Invalid request."); }
      if (!payload || typeof payload.phone !== "string") return failure("Please enter a 10 digit mobile number.");
      const phone = normalizePhone(payload.phone);
      if (!isValidPhone(phone)) return failure("Please enter a 10 digit mobile number.");
      try {
        const stats = await getOtpRequestStats(phone, config.purpose);
        if (stats.requestCount >= OTP_DAILY_LIMIT) return failure("You have reached today's OTP limit. Please try again later.", 429);
        if (stats.latestCreatedAt) {
          const cooldownSeconds = Math.max(0, OTP_RESEND_SECONDS - Math.floor((Date.now() - stats.latestCreatedAt.getTime()) / 1000));
          if (cooldownSeconds) return failure(`Please wait ${cooldownSeconds}s before requesting another OTP.`, 429, { cooldownSeconds });
        }
        const baseUrl = process.env.NEXT_PUBLIC_N8N_BASE_URL?.replace(/\/$/, "");
        const secret = process.env.INTERNAL_REVIEW_SESSION_SECRET;
        if (!baseUrl || !secret) return failure("OTP service is unavailable. Please try again later.", 503);
        const otp = generateOtp();
        const expiresAt = new Date(Date.now() + OTP_TTL_MINUTES * 60 * 1000);
        const id = await insertOtpRequest({ phoneNumber: phone, purpose: config.purpose, otpHash: hashOtp(phone, otp), expiresAt, requestIpHash: hashForAudit(clientIp(request)), userAgent: request.headers.get("user-agent") });
        const response = await fetch(`${baseUrl}/webhook/dantam-otp`, {
          method: "POST",
          headers: { "Content-Type": "application/json", [process.env.N8N_OTP_AUTH_HEADER_NAME || "x-dantam-internal-secret"]: secret },
          body: JSON.stringify({ event: config.event, otp_request_id: id, purpose: config.purpose, country_code: OTP_COUNTRY_CODE, phone_number: phone, whatsapp_number: whatsappNumber(phone), otp, expires_at: expiresAt.toISOString(), source: config.source }),
          signal: AbortSignal.timeout(15000),
        });
        if (!response.ok) return failure("OTP delivery failed. Please try again.", 502);
        return NextResponse.json({ ok: true, cooldownSeconds: OTP_RESEND_SECONDS });
      } catch {
        return failure("Could not send OTP. Please try again later.", 503);
      }
    },
    async verify(request: NextRequest) {
      let payload: { phone?: unknown; otp?: unknown };
      try { payload = await request.json(); } catch { return failure("Invalid request."); }
      if (!payload || typeof payload.phone !== "string" || typeof payload.otp !== "string") return failure("Please enter your mobile number and 6 digit OTP.");
      const phone = normalizePhone(payload.phone);
      const otp = payload.otp.replace(/\D/g, "");
      if (!isValidPhone(phone) || !/^\d{6}$/.test(otp)) return failure("Please enter your mobile number and 6 digit OTP.");
      try {
        const row = await getLatestOtpRequest(phone, config.purpose);
        if (!row) return failure("Please request an OTP first.");
        // A previously verified database row is not proof that this browser owns the phone.
        if (row.expires_at.getTime() < Date.now()) return failure("This OTP has expired. Please request a new OTP.");
        if (row.attempt_count >= row.max_attempts) return failure("Too many incorrect attempts. Please request a new OTP.", 429);
        if (hashOtp(phone, otp) !== row.otp_hash) {
          await incrementOtpAttempt(Number(row.id));
          return failure("Incorrect OTP. Please try again.");
        }
        const verifiedAt = await markOtpVerified(Number(row.id));
        const response = NextResponse.json({ ok: true });
        setVerificationCookie(response, createVerificationCookieValue({ phoneNumber: phone, otpRequestId: Number(row.id), verifiedAt: verifiedAt.getTime(), purpose: config.purpose }), config.cookieName);
        return response;
      } catch {
        return failure("Could not verify OTP. Please try again later.", 503);
      }
    },
    async status(request: NextRequest) {
      try {
        const verification = readVerificationCookie(request, config.cookieName, config.purpose);
        return NextResponse.json({ ok: true, phone: verification?.phoneNumber ?? null }, { headers: { "Cache-Control": "no-store" } });
      } catch {
        return failure("Could not check mobile verification. Please try again.", 503);
      }
    },
  };
}
