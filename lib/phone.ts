// Shared phone-input formatter. Auto-formats to xxx-xxx-xxxx as the user types,
// and detects the common mistake of typing a leading "1" (the US country code)
// before the area code — e.g. "1-555-123-4567" — which would otherwise silently
// truncate the last digit when sliced to 10. We strip the leading 1 and flag it
// so the caller can show an obvious inline notice instead of corrupting the number.
export interface PhoneFormatResult {
  formatted: string;
  hadLeadingOne: boolean;
  /** Area code or exchange begins with 0 or 1, which no US number does. */
  invalidPrefix: boolean;
}

/** Server-side rule: a full number, area code and prefix not starting with 0 or 1. */
export const US_PHONE_REGEX = /^[2-9]\d{2}-[2-9]\d{2}-\d{4}$/;

export const US_PHONE_MESSAGE =
  "Enter a full 10-digit US phone number. Area code and prefix cannot start with 0 or 1.";

export const LEADING_ONE_NOTICE =
  "We removed the 1 at the start. US numbers don't need it — just enter your area code and number.";

export const PHONE_PREFIX_ERROR = "Area code and prefix can't start with 0 or 1.";

export function formatPhoneInput(raw: string): PhoneFormatResult {
  let digits = raw.replace(/\D/g, "");
  let hadLeadingOne = false;
  // No US area code starts with 1, so a leading 1 is always the country code.
  // Strip it as soon as it is typed or pasted, not only once an 11th digit
  // exists (an input capped at 12 characters can never reach that).
  while (digits.startsWith("1")) {
    digits = digits.slice(1);
    hadLeadingOne = true;
  }
  digits = digits.slice(0, 10);

  let formatted: string;
  if (digits.length === 0) formatted = "";
  else if (digits.length <= 3) formatted = digits;
  else if (digits.length <= 6) formatted = `${digits.slice(0, 3)}-${digits.slice(3)}`;
  else formatted = `${digits.slice(0, 3)}-${digits.slice(3, 6)}-${digits.slice(6)}`;

  const badNpa = digits.length >= 1 && /^[01]/.test(digits);
  const badNxx = digits.length >= 4 && /^[01]/.test(digits.slice(3));
  return { formatted, hadLeadingOne, invalidPrefix: badNpa || badNxx };
}

/** Server-side normalizer: digits only, drop a +1 country code, reformat as xxx-xxx-xxxx. */
export function normalizePhone(raw: unknown): string {
  if (typeof raw !== "string") return "";
  let d = raw.replace(/\D/g, "");
  if (d.length === 11 && d.startsWith("1")) d = d.slice(1);
  if (d.length !== 10) return raw.trim();
  return `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}`;
}

export function formatZipInput(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 5);
}
