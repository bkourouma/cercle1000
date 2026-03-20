export const REFERRAL_CAPTURE_SOURCES = {
  admin: "admin",
  api: "api",
  signup: "signup"
} as const;

export const REFERRAL_DEFAULT_QUALIFICATION_TRIGGER = "first_confirmed_payment";
export const REFERRAL_DEFAULT_REVERSAL_POLICY = "revoke_on_refund";
export const REFERRAL_DEFAULT_SCOPE = "*";
export const REFERRAL_CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

export const REFERRAL_STATUS_ORDER = [
  "pending_qualification",
  "qualified",
  "cancelled",
  "revoked"
] as const;

export const REFERRAL_REWARD_STATUS_ORDER = [
  "pending",
  "granted",
  "used",
  "cancelled",
  "revoked"
] as const;
