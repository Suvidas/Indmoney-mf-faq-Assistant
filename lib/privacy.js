// Spots personal details so a message can be blocked before it goes anywhere.
// Runs in the browser first (the message never leaves the device) and again on the server.
// When unsure it blocks: a wrongly blocked question is better than a leaked number.

export const BLOCKED_MESSAGE =
  "⚠️ This message has been blocked and was not read. For your safety, please do not share your Aadhaar, PAN, phone number, email, account number, OTP or any other personal details in this chat.";

const SECRET = "(?:otp|one[\\s-]?time[\\s-]?password|passcode|password|pin|cvv|folio|account|acct|a\\/c|aadhaar|aadhar|pan|phone|mobile)";
const FILLER = "(?:\\s*(?:numbers?|no\\.?|num|code|is|was|my|the|id|card|[:#=.,-]))*\\s*";
const DIGIT_WORD = "(?:zero|oh|one|two|three|four|five|six|seven|eight|nine|double|triple)";

const PATTERNS = [
  /[\w.+-]+\s?@\s?[a-z][\w-]*/i, // email or UPI ID
  /\b[\w.+-]+\s*[([]at[)\]]\s*[\w-]+/i, // name (at) site
  /\b[a-z]{5}\d{4}[a-z]\b/i, // PAN
  /\b[A-Z]{5}[\s-]\d{4}[\s-]?[A-Z]\b/, // PAN with gaps
  /(?:\d[\s\-./()_+]*){9,}/, // Aadhaar, phone or account number
  /\d{4},\s?\d{4},\s?\d{4}|\d{5},\s?\d{5}/, // the same, split by commas
  new RegExp(`\\b${SECRET}\\b${FILLER}[a-z]{0,3}\\d{3,}`, "i"), // "OTP is 4821"
  new RegExp(`\\b\\d{3,}\\s+(?:is|as)?\\s*(?:my|the)\\s+${SECRET}\\b`, "i"), // "4821 is my OTP"
  new RegExp(`(?:\\b${DIGIT_WORD}\\b[\\s,-]*){6,}`, "i"), // numbers spelled out
];

export function hasPersonalData(message) {
  const text = message
    .normalize("NFKC")
    .replace(/[​-‍⁠﻿]/g, "")
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
  return PATTERNS.some((pattern) => pattern.test(text));
}
