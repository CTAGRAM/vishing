export const PATTERNS = {
  OTP: /\b(otp|one time password|pin|code)\b/i,
  CREDIT_CARD: /\b(?:\d[ -]*?){13,16}\b/,
  BANK_ACCOUNT: /\b(?:account|acct|acc)\s*(?:number|no|#)?\s*:?\s*\d{8,12}\b/i,
  SSN_AADHAAR: /\b\d{3}-\d{2}-\d{4}\b|\b\d{4}\s\d{4}\s\d{4}\b/, // Basic SSN or Aadhaar
  URGENCY_TIME: /\b(immediately|right now|urgent|within \d+ (hours|minutes)|today)\b/i,
  FEAR_ARREST: /\b(warrant|arrest|police|cbi|rbi|fbi|irs|taxes|court|jail)\b/i,
};
