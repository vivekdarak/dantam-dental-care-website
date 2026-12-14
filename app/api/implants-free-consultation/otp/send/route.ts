import { campaignOtpHandlers } from "@/lib/campaign-otp-routes";
import { IMPLANT_OTP_COOKIE, IMPLANT_OTP_PURPOSE } from "@/lib/implant-otp";

export const { send: POST } = campaignOtpHandlers({
  purpose: IMPLANT_OTP_PURPOSE,
  cookieName: IMPLANT_OTP_COOKIE,
  source: "dantamdentalcare.com/implants-free-consultation",
  event: "implant_consultation_otp",
});
